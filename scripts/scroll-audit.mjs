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
const PORT = 5197;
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
  'celebrate',
  'contact',
];

const PERCENTS = [0, 0.25, 0.5, 0.75, 1];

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
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`Vite server did not respond within ${timeoutMs}ms`);
}

async function buildContactSheet(browser, tiles, outPath, title, cols = 5) {
  const page = await browser.newPage({ viewport: { width: 1500, height: 100 } });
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
        body { background: #0e0f0c; color: #f2f3eb; font-family: system-ui, sans-serif; padding: 18px; }
        h1 { font-size: 16px; letter-spacing: 0.08em; text-transform: uppercase; color: #c8ff2e; margin-bottom: 12px; }
        .grid { display: grid; grid-template-columns: repeat(${cols}, minmax(0, 1fr)); gap: 8px; }
        .tile { background: #161813; border: 1px solid rgba(255,255,255,0.14); border-radius: 5px; overflow: hidden; }
        .label { font-size: 10px; padding: 4px 7px; background: #1e2119; color: #e8efe1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; border-bottom: 1px solid rgba(255,255,255,0.08); }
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

async function wheelToTarget(page, targetY, stepDelta = 340) {
  const maxStep = 65;
  for (let i = 0; i < maxStep; i++) {
    const curY = await page.evaluate(() => window.scrollY);
    const diff = targetY - curY;
    if (Math.abs(diff) <= 32) break;
    const chunk = Math.sign(diff) * Math.min(Math.abs(diff), stepDelta);
    await page.mouse.wheel(0, chunk);
    await page.waitForTimeout(45);
  }
  // Nudge final position accurately after wheel inertia settles
  await page.waitForTimeout(260);
  const settledY = await page.evaluate(() => window.scrollY);
  if (Math.abs(targetY - settledY) > 120) {
    await page.evaluate((y) => window.scrollTo(0, y), targetY);
    await page.waitForTimeout(320);
  }
}

async function auditViewport(browser, viewportName, viewport, sheetOutPath) {
  const dir = path.join(OUT_DIR, viewportName);
  const videoDir = path.join(OUT_DIR, 'videos', viewportName);
  ensureDir(dir);
  ensureDir(videoDir);

  const context = await browser.newContext({
    viewport,
    recordVideo: { dir: videoDir, size: viewport },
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
  await page.waitForTimeout(800);

  await page.mouse.move(Math.round(viewport.width * 0.5), Math.round(viewport.height * 0.5));

  const overflowFindings = [];
  const clippedFindings = [];
  const overlapFindings = [];
  const tiles = [];

  // Record section bounds in document space initially (without scroll interference)
  const totalHeight = await page.evaluate(() => document.documentElement.scrollHeight);

  // Sweep with mouse.wheel through sections and capture 0, 25, 50, 75, 100% of each section
  for (const id of SECTIONS) {
    const bounds = await page.evaluate((secId) => {
      const el = document.getElementById(secId);
      if (!el) return null;
      const pinSpacer = el.closest('.pin-spacer');
      const target = pinSpacer || el;
      const rect = target.getBoundingClientRect();
      return {
        top: Math.max(0, Math.round(rect.top + window.scrollY)),
        height: Math.max(target.offsetHeight, window.innerHeight),
      };
    }, id);

    if (!bounds) continue;
    const span = Math.max(120, bounds.height - viewport.height);

    for (const pct of PERCENTS) {
      const targetY = Math.min(
        Math.max(0, totalHeight - viewport.height),
        Math.round(bounds.top + span * pct)
      );

      await wheelToTarget(page, targetY);

      const metrics = await page.evaluate((secId) => {
        const vw = window.innerWidth;
        const overflow = Math.max(0, document.documentElement.scrollWidth - vw);
        const clipped = [];
        const el = document.getElementById(secId);
        if (el) {
          const checkNodes = el.querySelectorAll(
            'h1, h2, h3, .mfs-pullquote, .mfs-bio, .mfs-scatter-card, .hof-card, .gh-card, .fb-exp-item, .sc-group-card, .sc-cert-card, .footer-closing-line'
          );
          checkNodes.forEach((node) => {
            if (node.closest('.marquee-viewport, .hof-mobile-carousel, .sc-outline-strip, .mfs-band-wrap, .pin-spacer')) {
              return;
            }
            const r = node.getBoundingClientRect();
            const cs = getComputedStyle(node);
            if (cs.display === 'none' || cs.visibility === 'hidden' || r.width === 0 || r.height === 0) return;
            if (r.top >= 0 && r.bottom <= window.innerHeight) {
              if (r.right > vw + 6 || r.left < -6) {
                clipped.push(`${node.className || node.tagName} (${Math.round(r.left)}..${Math.round(r.right)} vs ${vw})`);
              }
            }
          });
        }

        const themeBg = getComputedStyle(document.body).getPropertyValue('--bg').trim() || getComputedStyle(document.body).backgroundColor;
        return { overflow, clipped, themeBg };
      }, id);

      if (metrics.overflow > 0) {
        overflowFindings.push(`${id}@${Math.round(pct * 100)}%: +${metrics.overflow}px`);
      }
      if (metrics.clipped.length > 0) {
        clippedFindings.push(`${id}@${Math.round(pct * 100)}%: ${metrics.clipped.join(', ')}`);
      }

      const shotFile = path.join(dir, `${id}_${Math.round(pct * 100)}.jpg`);
      await page.screenshot({ path: shotFile, type: 'jpeg', quality: 78 });
      tiles.push({ label: `${id} ${Math.round(pct * 100)}%`, file: shotFile });
    }
  }

  // Smooth wheel scroll back up to verify reverse behavior
  await wheelToTarget(page, 0, 600);

  const videoPath = await page.video()?.path();
  await context.close();

  const savedVideo = path.join(OUT_DIR, 'videos', `audit-${viewportName}.webm`);
  if (videoPath && fs.existsSync(videoPath)) {
    fs.copyFileSync(videoPath, savedVideo);
    fs.unlinkSync(videoPath);
  }

  await buildContactSheet(
    browser,
    tiles,
    sheetOutPath,
    `After Lando Scroll Overhaul — ${viewportName} (0% / 25% / 50% / 75% / 100% per section)`,
    5
  );

  return {
    viewport: viewportName,
    consoleErrors,
    pageErrors,
    failedRequests,
    overflowFindings,
    clippedFindings,
    overlapFindings,
    video: savedVideo,
  };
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

    const r1920 = await auditViewport(
      browser,
      '1920x1080',
      { width: 1920, height: 1080 },
      path.join(ARTIFACT_DIR, 'after_lando_1920.jpg')
    );
    const r1280 = await auditViewport(
      browser,
      '1280x720',
      { width: 1280, height: 720 },
      path.join(ARTIFACT_DIR, 'after_lando_desktop_1280.jpg')
    );
    const r390 = await auditViewport(
      browser,
      '390x844',
      { width: 390, height: 844 },
      path.join(ARTIFACT_DIR, 'after_lando_mobile_390.jpg')
    );

    await browser.close();

    const report = { results: [r1920, r1280, r390] };
    console.log(JSON.stringify(report, null, 2));

    const failed = report.results.some(
      (r) =>
        r.consoleErrors.length ||
        r.pageErrors.length ||
        r.failedRequests.length ||
        r.overflowFindings.length ||
        r.clippedFindings.length
    );
    if (failed) process.exitCode = 1;
  } finally {
    vite.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
