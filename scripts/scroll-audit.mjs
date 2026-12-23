import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'audit', 'scroll');
const ARTIFACT_DIR = path.join(
  'C:',
  'Users',
  'spook',
  '.gemini',
  'antigravity',
  'brain',
  'f97f5244-d966-423f-bb43-d78b44237e1c'
);
const PORT = 5195;
const BASE_URL = `http://localhost:${PORT}/?fx=1`;

const SECTIONS = [
  'home',
  'about',
  'about-story',
  'split-titles',
  'projects',
  'opensource',
  'experience',
  'skills',
  'certifications',
  'nyxora',
  'contact',
];

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return true;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Vite server did not respond within ${timeoutMs}ms`);
}

async function scrollToY(page, targetY) {
  await page.evaluate((y) => {
    window.scrollTo({ top: y, behavior: 'auto' });
    window.dispatchEvent(new Event('scroll'));
  }, Math.max(0, Math.round(targetY)));
  await page.waitForTimeout(480);
}

async function buildContactSheet(browser, tiles, outPath, title, cols = 6) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 100 } });
  const tileHtml = tiles
    .map((tile) => {
      const dataUrl = `data:image/jpeg;base64,${fs.readFileSync(tile.file).toString('base64')}`;
      return `
        <div class="tile">
          <div class="label">${tile.label}</div>
          <img src="${dataUrl}" />
        </div>
      `;
    })
    .join('');

  const html = `<!doctype html>
  <html>
    <head>
      <style>
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0e0f0c; color: #f2f3eb; font-family: system-ui, sans-serif; padding: 20px; }
        h1 { font-size: 18px; letter-spacing: 0.08em; text-transform: uppercase; color: #c8ff2e; margin-bottom: 14px; }
        .grid { display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); gap: 10px; }
        .tile { background: #171a14; border: 1px solid rgba(255,255,255,0.12); border-radius: 6px; overflow: hidden; }
        .label { font-size: 11px; padding: 5px 8px; background: #1e2119; color: #e8efe1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; border-bottom: 1px solid rgba(255,255,255,0.08); }
        img { display: block; width: 100%; height: auto; }
      </style>
    </head>
    <body>
      <h1>${title}</h1>
      <div class="grid">${tileHtml}</div>
    </body>
  </html>`;

  await page.setContent(html, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.evaluate(() =>
    Promise.all(
      Array.from(document.images).map((img) =>
        img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; })
      )
    )
  );
  await page.screenshot({ path: outPath, type: 'jpeg', quality: 82, fullPage: true });
  await page.close();
}

async function auditViewport(browser, viewportName, viewport, captureSections = true) {
  const dir = path.join(OUT_DIR, viewportName);
  ensureDir(dir);

  const context = await browser.newContext({ viewport });
  await context.addInitScript(() => {
    try {
      sessionStorage.setItem('sumit-preloader-done', '1');
    } catch {
      // ignore
    }
  });

  const page = await context.newPage();
  // Fulfill offline external font stylesheets with empty 200 in sandboxed audit so local console stays clean
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', (err) => pageErrors.push(String(err)));
  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().includes('favicon.ico')) {
      failedRequests.push(`${res.status()} ${res.url()}`);
    }
  });

  await page.goto(BASE_URL, { waitUntil: 'load', timeout: 60000 });
  await page.evaluate(() => document.fonts?.ready);
  await page.waitForTimeout(1000);

  const overflowFindings = [];
  const invisibleHeadings = [];
  const tiles = [];

  // Disable CSS smooth-scroll on programmatic audit steps so exact Y stops match
  await page.addStyleTag({ content: 'html { scroll-behavior: auto !important; }' });

  if (captureSections) {
    for (const id of SECTIONS) {
      const box = await page.evaluate((secId) => {
        const el = document.getElementById(secId);
        if (!el) return null;
        const rect = el.getBoundingClientRect();
        return {
          top: rect.top + window.scrollY,
          height: rect.height,
          innerHeight: window.innerHeight,
        };
      }, id);

      if (!box) continue;

      const enterY = Math.max(0, box.top - box.innerHeight * 0.35);
      const midY = box.top;
      const exitY =
        id === 'contact'
          ? await page.evaluate(() => Math.max(0, document.documentElement.scrollHeight - window.innerHeight))
          : Math.max(midY, box.top + Math.max(120, box.height - box.innerHeight * 0.72));

      const phases = [
        ['enter', enterY],
        ['middle', midY],
        ['exit', exitY],
      ];

      for (const [phase, targetY] of phases) {
        await scrollToY(page, targetY);
        if (id === 'contact' && phase === 'exit') {
          await page.waitForTimeout(700);
        }

        const metrics = await page.evaluate((secId) => {
          const docOverflow =
            document.documentElement.scrollWidth > window.innerWidth
              ? document.documentElement.scrollWidth - window.innerWidth
              : 0;
          const el = document.getElementById(secId);
          let stuckCount = 0;
          if (el) {
            const headings = el.querySelectorAll('h1, h2, h3');
            headings.forEach((h) => {
              const r = h.getBoundingClientRect();
              if (r.top >= -40 && r.bottom <= window.innerHeight + 40) {
                if (parseFloat(getComputedStyle(h).opacity) < 0.08) {
                  stuckCount += 1;
                }
              }
            });
          }
          return { docOverflow, stuckCount };
        }, id);

        if (metrics.docOverflow > 0) {
          overflowFindings.push(`${id}/${phase}: +${metrics.docOverflow}px`);
        }
        if (metrics.stuckCount > 0 && phase === 'middle') {
          invisibleHeadings.push(`${id}/${phase}: ${metrics.stuckCount} low-opacity heading`);
        }

        const file = path.join(dir, `${id}_${phase}.jpg`);
        await page.screenshot({ path: file, type: 'jpeg', quality: 82 });
        tiles.push({ label: `${id} · ${phase}`, file });
      }
    }
  } else {
    const docOverflow = await page.evaluate(
      () => Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
    );
    if (docOverflow > 0) {
      overflowFindings.push(`top: +${docOverflow}px`);
    }
  }

  await context.close();
  return { viewportName, consoleErrors, pageErrors, failedRequests, overflowFindings, invisibleHeadings, tiles };
}

async function recordScrollThrough(browser) {
  const videoDir = path.join(OUT_DIR, 'videos');
  const frameDir = path.join(OUT_DIR, 'video-frames');
  ensureDir(videoDir);
  ensureDir(frameDir);

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: videoDir, size: { width: 1280, height: 720 } },
  });
  await context.addInitScript(() => {
    try {
      sessionStorage.setItem('sumit-preloader-done', '1');
    } catch {
      // ignore
    }
  });

  const page = await context.newPage();
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.fulfill({ status: 200, contentType: 'text/css', body: '' })
  );
  await page.goto(BASE_URL, { waitUntil: 'load', timeout: 60000 });
  await page.evaluate(() => document.fonts?.ready);
  await page.waitForTimeout(900);

  const maxScroll = await page.evaluate(
    () => Math.max(1000, document.documentElement.scrollHeight - window.innerHeight)
  );

  // Forward scroll (top -> bottom)
  const forwardFrames = [];
  const steps = 10;
  for (let i = 0; i <= steps; i++) {
    const y = Math.round((maxScroll * i) / steps);
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(i === steps ? 900 : 280);
    if (i % 2 === 0) {
      const f = path.join(frameDir, `fwd_${i}.jpg`);
      await page.screenshot({ path: f, type: 'jpeg', quality: 80 });
      forwardFrames.push({ label: `FWD ${Math.round((i / steps) * 100)}%`, file: f });
    }
  }

  // Reverse scroll (bottom -> top)
  const reverseFrames = [];
  for (let i = steps; i >= 0; i--) {
    const y = Math.round((maxScroll * i) / steps);
    await page.evaluate((pos) => window.scrollTo(0, pos), y);
    await page.waitForTimeout(240);
    if (i % 2 === 0) {
      const f = path.join(frameDir, `rev_${steps - i}.jpg`);
      await page.screenshot({ path: f, type: 'jpeg', quality: 80 });
      reverseFrames.push({ label: `REV ${Math.round((i / steps) * 100)}%`, file: f });
    }
  }

  const videoPath = await page.video()?.path();
  await context.close();

  const savedVideo = path.join(videoDir, 'scroll-forward-reverse-1280.webm');
  if (videoPath && fs.existsSync(videoPath)) {
    fs.copyFileSync(videoPath, savedVideo);
    fs.unlinkSync(videoPath);
  }

  await buildContactSheet(
    browser,
    [...forwardFrames, ...reverseFrames],
    path.join(ARTIFACT_DIR, 'scroll_audit_videos.jpg'),
    'Forward & Reverse Scroll-Through Frames (1280x720)',
    4
  );

  return { videoFile: savedVideo };
}

async function main() {
  ensureDir(OUT_DIR);
  ensureDir(ARTIFACT_DIR);

  const vite = spawn(
    process.execPath,
    [path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), '--port', String(PORT), '--strictPort'],
    { cwd: ROOT, stdio: 'ignore' }
  );

  try {
    await waitForServer(`http://localhost:${PORT}/`);
    const browser = await chromium.launch({ headless: true });

    const desktop1280 = await auditViewport(browser, '1280x720', { width: 1280, height: 720 }, true);
    const mobile390 = await auditViewport(browser, '390x844', { width: 390, height: 844 }, true);
    const tablet768 = await auditViewport(browser, '768x1024', { width: 768, height: 1024 }, false);
    const wide1920 = await auditViewport(browser, '1920x1080', { width: 1920, height: 1080 }, false);

    await buildContactSheet(
      browser,
      desktop1280.tiles,
      path.join(ARTIFACT_DIR, 'scroll_audit_desktop_1280.jpg'),
      'Scroll Audit — Desktop 1280x720 (Enter / Middle / Exit per Section)',
      6
    );
    await buildContactSheet(
      browser,
      mobile390.tiles,
      path.join(ARTIFACT_DIR, 'scroll_audit_mobile_390.jpg'),
      'Scroll Audit — Mobile 390x844 (Enter / Middle / Exit per Section)',
      6
    );

    const videoRes = await recordScrollThrough(browser);
    await browser.close();

    const summary = {
      viewports: [desktop1280, mobile390, tablet768, wide1920].map((v) => ({
        viewport: v.viewportName,
        consoleErrors: v.consoleErrors,
        pageErrors: v.pageErrors,
        failedRequests: v.failedRequests,
        overflowFindings: v.overflowFindings,
        invisibleHeadings: v.invisibleHeadings,
      })),
      videoFile: videoRes.videoFile,
    };

    console.log(JSON.stringify(summary, null, 2));

    const hasErrors = summary.viewports.some(
      (v) =>
        v.consoleErrors.length > 0 ||
        v.pageErrors.length > 0 ||
        v.failedRequests.length > 0 ||
        v.overflowFindings.length > 0
    );
    if (hasErrors) {
      process.exitCode = 1;
    }
  } finally {
    vite.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
