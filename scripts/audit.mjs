import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const VIEWPORTS = [
  { name: '1920x1080', width: 1920, height: 1080, isMobile: false },
  { name: '1440x900', width: 1440, height: 900, isMobile: false },
  { name: '1280x720', width: 1280, height: 720, isMobile: false },
  { name: '768x1024', width: 768, height: 1024, isMobile: true },
  { name: '390x844', width: 390, height: 844, isMobile: true },
];

const args = process.argv.slice(2);
const tagIdx = args.indexOf('--tag');
const tag = tagIdx !== -1 && args[tagIdx + 1] ? args[tagIdx + 1] : '';
const baseAuditDir = tag ? path.resolve('audit', tag) : path.resolve('audit');

async function isServerUp(url) {
  try {
    const res = await fetch(url);
    return res.ok;
  } catch {
    return false;
  }
}

async function ensureViteServer() {
  for (const candidate of ['http://127.0.0.1:5173', 'http://localhost:5173']) {
    if (await isServerUp(candidate)) {
      console.log(`[audit] Using running dev server on ${candidate}`);
      return { url: candidate, proc: null };
    }
  }

  console.log('[audit] Spawning local Vite dev server...');
  const viteBin = path.resolve('node_modules', 'vite', 'bin', 'vite.js');
  const proc = spawn(process.execPath, [viteBin, '--port', '5173', '--host', '127.0.0.1'], {
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });

  let detectedUrl = null;
  let logs = '';
  const handleOut = (chunk) => {
    const ansiRegex = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g');
    const txt = chunk.toString().replace(ansiRegex, '');
    logs += txt;
    const m = txt.match(/https?:\/\/(?:127\.0\.0\.1|localhost):\d+/);
    if (m) detectedUrl = m[0];
  };
  proc.stdout.on('data', handleOut);
  proc.stderr.on('data', handleOut);

  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    const checkUrl = detectedUrl || 'http://127.0.0.1:5173';
    if (await isServerUp(checkUrl)) {
      console.log(`[audit] Vite dev server ready at ${checkUrl}`);
      return { url: checkUrl, proc };
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  proc.kill();
  throw new Error(`Timed out waiting for Vite dev server. Output:\n${logs}`);
}

async function auditViewport(browser, baseUrl, vp) {
  console.log(`[audit] Auditing viewport ${vp.name}...`);
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    deviceScaleFactor: 1,
    hasTouch: vp.isMobile,
    isMobile: vp.isMobile,
  });
  const page = await context.newPage();

  const consoleErrors = [];
  const failedRequests = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  page.on('pageerror', (err) => {
    consoleErrors.push(`pageerror: ${err.message}`);
  });
  page.on('response', (res) => {
    if (res.status() >= 400) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });
  page.on('requestfailed', (req) => {
    failedRequests.push(`FAILED ${req.url()} (${req.failure()?.errorText || 'unknown'})`);
  });

  await page.addInitScript(() => {
    try {
      sessionStorage.setItem('sv_preloaded', '1');
    } catch {
      // ignore
    }
  });

  await page.goto(`${baseUrl}/?fx=1`, { waitUntil: 'load', timeout: 30000 });
  await page.evaluate(() => document.fonts?.ready);
  await page.waitForTimeout(1600);

  const heroCheck = await page.evaluate(() => {
    const stage = document.querySelector('.hero-swap-stage');
    const canvas = document.querySelector('.hero-fx');
    const ribbons = document.querySelector('.hero-ribbons');
    const h1 = document.querySelector('h1');
    return {
      hasStage: Boolean(stage),
      canvasRect: canvas ? canvas.getBoundingClientRect().toJSON() : null,
      ribbonsRect: ribbons ? ribbons.getBoundingClientRect().toJSON() : null,
      heroModeAttr: stage?.getAttribute('data-hero-mode') || null,
      wordmarkText: h1?.textContent?.trim() || null,
    };
  });

  const sections = await page.evaluate(() => {
    const nodes = Array.from(
      document.querySelectorAll('section.panel, footer.panel, main > section, footer')
    );
    const seen = new Set();
    return nodes
      .filter((el) => {
        if (seen.has(el)) return false;
        seen.add(el);
        return true;
      })
      .map((el, i) => ({
        index: i,
        id: el.id || el.tagName.toLowerCase(),
        tag: el.tagName.toLowerCase(),
      }));
  });

  const vpDir = path.join(baseAuditDir, vp.name);
  await fs.mkdir(vpDir, { recursive: true });

  const panelReports = [];

  for (let i = 0; i < sections.length; i++) {
    const sec = sections[i];
    if (i === 0) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(500);
    } else {
      const heroLocked = await page.evaluate(() => getComputedStyle(document.body).overflow === 'hidden');
      if (heroLocked) {
        const cue = page.locator('.hero-scroll-cue');
        if (await cue.isVisible().catch(() => false)) {
          await cue.click();
          await page.waitForTimeout(2100);
        }
      }
      await page.evaluate((idx) => {
        const all = Array.from(
          document.querySelectorAll('section.panel, footer.panel, main > section, footer')
        );
        const seen = new Set();
        const uniq = all.filter((el) => {
          if (seen.has(el)) return false;
          seen.add(el);
          return true;
        });
        const el = uniq[idx];
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          window.scrollTo(0, top);
        }
      }, i);
      await page.waitForTimeout(1000);
    }

    const metrics = await page.evaluate((idx) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const horizOverflow = document.documentElement.scrollWidth > vw + 1;
      const all = Array.from(
        document.querySelectorAll('section.panel, footer.panel, main > section, footer')
      );
      const seen = new Set();
      const uniq = all.filter((el) => {
        if (seen.has(el)) return false;
        seen.add(el);
        return true;
      });
      const secEl = uniq[idx];
      const clipped = [];

      if (secEl) {
        const checkNodes = secEl.querySelectorAll(
          'h1, h2, h3, .hero-word, .hero-sign, .mfs-row-one-card, .media-slot, .hof-card, .split-block-title, .split-block-card, .fb-exp-item'
        );
        for (const node of checkNodes) {
          const style = getComputedStyle(node);
          if (style.display === 'none' || style.visibility === 'hidden') continue;
          const r = node.getBoundingClientRect();
          if (r.width === 0 || r.height === 0) continue;
          const isHorizontalTrackChild = Boolean(node.closest('.hof-track'));
          const cutRight = !isHorizontalTrackChild && r.right > vw + 4;
          const cutLeft = !isHorizontalTrackChild && r.left < -4;
          const cutBottom =
            r.top >= 0 && r.top < vh && r.bottom > vh + 4 && secEl.offsetHeight <= vh + 24;
          if (cutRight || cutLeft || cutBottom) {
            clipped.push({
              selector:
                node.className?.toString().split(' ').slice(0, 2).join('.') || node.tagName,
              text: (node.textContent || '').trim().slice(0, 40),
              left: Math.round(r.left),
              right: Math.round(r.right),
              top: Math.round(r.top),
              bottom: Math.round(r.bottom),
              vw,
              vh,
            });
          }
        }
      }

      return {
        scrollY: Math.round(window.scrollY),
        scrollWidth: document.documentElement.scrollWidth,
        vw,
        vh,
        horizOverflow,
        clipped,
      };
    }, i);

    const filename = `${String(i).padStart(2, '0')}-${sec.id}.png`;
    await page.screenshot({ path: path.join(vpDir, filename) });

    panelReports.push({
      panel: `${String(i).padStart(2, '0')}-${sec.id}`,
      ...metrics,
    });
  }

  let menuScrollCheck = null;
  if (vp.name === '1280x720') {
    await page.evaluate(() => window.scrollTo(0, 720));
    await page.waitForTimeout(350);
    // Simulate slight upward wheel so sticky header glides into view cleanly
    await page.mouse.wheel(0, -120);
    await page.waitForTimeout(600);
    const yBeforeMenu = await page.evaluate(() => Math.round(window.scrollY));
    await page.locator('.header-menu-btn').click();
    await page.waitForTimeout(950);
    await page.locator('.menu-overlay-close').click();
    await page.waitForTimeout(750);
    const yAfterMenu = await page.evaluate(() => Math.round(window.scrollY));

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(1300);
    const yAfterArrowDown = await page.evaluate(() => Math.round(window.scrollY));
    menuScrollCheck = { yBeforeMenu, yAfterMenu, yAfterArrowDown };
  }

  await context.close();
  return {
    viewport: vp.name,
    heroCheck,
    menuScrollCheck,
    consoleErrors,
    failedRequests,
    panelReports,
  };
}

async function main() {
  const { url, proc } = await ensureViteServer();
  const browser = await chromium.launch({ headless: true });

  try {
    const results = [];
    for (const vp of VIEWPORTS) {
      const rep = await auditViewport(browser, url, vp);
      results.push(rep);
    }

    await fs.mkdir(baseAuditDir, { recursive: true });
    await fs.writeFile(path.join(baseAuditDir, 'report.json'), JSON.stringify(results, null, 2));

    console.log(`\n=== AUDIT SUMMARY (${tag || 'latest'}) ===`);
    for (const r of results) {
      const totalClipped = r.panelReports.reduce((acc, p) => acc + p.clipped.length, 0);
      const overflowCount = r.panelReports.filter((p) => p.horizOverflow).length;
      console.log(
        `[${r.viewport}] errors=${r.consoleErrors.length} failedReqs=${r.failedRequests.length} overflowPanels=${overflowCount} clippedBoxes=${totalClipped} heroCanvas=${r.heroCheck.canvasRect?.width}x${r.heroCheck.canvasRect?.height}`
      );
      if (r.menuScrollCheck) {
        console.log('  Menu & Keyboard Check:', r.menuScrollCheck);
      }
      if (r.consoleErrors.length) console.log('  Console Errors:', r.consoleErrors);
      if (r.failedRequests.length) console.log('  Failed Requests:', r.failedRequests);
      for (const p of r.panelReports) {
        if (p.horizOverflow || p.clipped.length) {
          console.log(`  Panel ${p.panel}: overflow=${p.horizOverflow} (${p.scrollWidth}/${p.vw}) clipped=${JSON.stringify(p.clipped.slice(0, 4))}`);
        }
      }
    }
  } finally {
    await browser.close();
    if (proc) proc.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
