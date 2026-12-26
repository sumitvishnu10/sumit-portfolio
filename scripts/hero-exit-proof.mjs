import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const ARTIFACT_DIR = path.join(
  'C:',
  'Users',
  'spook',
  '.gemini',
  'antigravity',
  'brain',
  '3d486cd6-a7ff-4e7c-be82-ec81aa9f501e'
);
const REF_DIR = path.join(ARTIFACT_DIR, '.user_uploaded');
const SHRINK_REF = path.join(REF_DIR, 'media_1798074628237_ddb715c4.mp4');
const SIG_REF = path.join(REF_DIR, 'media_1798074638542_1daa8524.mp4');
const OUT_DIR = path.join(ARTIFACT_DIR, 'hero_exit_proof');

const PORT = 5199;
const BASE_URL = `http://localhost:${PORT}/?fx=1&skipIntro=1`;
const TARGET_PROGRESS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0];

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
  throw new Error('Vite server timeout');
}

async function extractVideoFrames(browser, videoPath, timesSec, labelPrefix) {
  if (!fs.existsSync(videoPath)) return [];
  const dataUrl = `data:video/mp4;base64,${fs.readFileSync(videoPath).toString('base64')}`;
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  await page.setContent(`
    <html><body style="margin:0;background:#000;display:flex;align-items:center;justify-content:center">
      <video id="v" muted playsinline preload="auto" style="width:100vw;height:100vh;object-fit:contain"></video>
    </body></html>
  `);
  await page.evaluate((src) => {
    const v = document.getElementById('v');
    return new Promise((resolve, reject) => {
      v.onloadeddata = () => resolve();
      v.onerror = () => reject(new Error('Video load failed'));
      v.src = src;
    });
  }, dataUrl);

  const frames = [];
  for (const t of timesSec) {
    await page.evaluate((sec) => {
      const v = document.getElementById('v');
      return new Promise((resolve) => {
        const onSeek = () => {
          v.removeEventListener('seeked', onSeek);
          resolve();
        };
        v.addEventListener('seeked', onSeek);
        v.currentTime = Math.min(sec, Math.max(0, (v.duration || sec) - 0.05));
      });
    }, t);
    await page.waitForTimeout(60);
    const buf = await page.screenshot({ type: 'jpeg', quality: 80 });
    frames.push({
      label: `${labelPrefix} @ ${t.toFixed(1)}s`,
      src: `data:image/jpeg;base64,${buf.toString('base64')}`,
    });
  }
  await page.close();
  return frames;
}

async function getPinSpan(page) {
  return page.evaluate(() => {
    const pinSpacer = document.querySelector('#home')?.closest('.pin-spacer');
    if (pinSpacer) {
      return Math.max(1, pinSpacer.offsetHeight - window.innerHeight);
    }
    return Math.round(window.innerHeight * (window.innerWidth < 768 ? 2.0 : 2.6));
  });
}

async function getHeroProgress(page, pinSpan) {
  return page.evaluate((span) => {
    return Math.max(0, Math.min(1, window.scrollY / Math.max(1, span)));
  }, pinSpan);
}

async function collectMetrics(page, label) {
  return page.evaluate((lbl) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const overflow = Math.max(0, document.documentElement.scrollWidth - vw);
    const bodyStyle = getComputedStyle(document.body);
    const bgColor = bodyStyle.backgroundColor;
    const bgVar = bodyStyle.getPropertyValue('--bg').trim();
    const header = document.querySelector('.fixed-header');
    const headerDark = header?.classList.contains('is-hero-dark') || false;
    const headerTransform = header ? getComputedStyle(header).transform : '';

    const card = document.querySelector('.hero-exit .card');
    const cardStyle = card ? getComputedStyle(card) : null;
    const cardClip = cardStyle?.clipPath || '';
    const cardOpacity = cardStyle ? parseFloat(cardStyle.opacity) : 0;
    const cardPointer = card ? card.style.pointerEvents || cardStyle.pointerEvents : '';

    const heroFx = document.querySelector('.hero-fx');
    const fxRect = heroFx ? heroFx.getBoundingClientRect() : null;

    const bands = document.querySelector('.hero-exit .bands');
    const bandsOpacity = bands ? parseFloat(getComputedStyle(bands).opacity) : 0;
    const row1 = document.querySelector('.hero-band-row--1');
    const row2 = document.querySelector('.hero-band-row--2');
    const row1X = row1 ? new DOMMatrixReadOnly(getComputedStyle(row1).transform).m41 : 0;
    const row2X = row2 ? new DOMMatrixReadOnly(getComputedStyle(row2).transform).m41 : 0;

    const lockup = document.querySelector('.hero-exit .lockup');
    const lockupOpacity = lockup ? parseFloat(getComputedStyle(lockup).opacity) : 0;
    const isFallbackFont = lockup?.classList.contains('is-no-script-font') || false;
    const scriptSvg = document.querySelector('.lockup-script-svg');
    const scriptOpacity = scriptSvg ? parseFloat(getComputedStyle(scriptSvg).opacity) : 0;
    const scriptClip = scriptSvg ? getComputedStyle(scriptSvg).clipPath : '';
    const realSig = document.querySelector('.lockup-real-sig');
    const realSigOpacity = realSig ? parseFloat(getComputedStyle(realSig).opacity) : 0;
    const realSigRect = realSig ? realSig.getBoundingClientRect() : null;
    const wordEl = document.querySelector('.lockup-word');
    const wordOpacity = wordEl ? parseFloat(getComputedStyle(wordEl).opacity) : 0;
    const wordRect = wordEl ? wordEl.getBoundingClientRect() : null;

    const aboutEl = document.getElementById('about');
    const aboutTop = aboutEl ? Math.round(aboutEl.getBoundingClientRect().top) : null;

    let scriptFontLoaded = false;
    for (const f of document.fonts || []) {
      if (f.family.replace(/['"]/g, '') === 'Mrs Saint Delafield' && f.status === 'loaded') {
        scriptFontLoaded = true;
      }
    }

    return {
      label: lbl,
      scrollY: Math.round(window.scrollY),
      overflow,
      bgColor,
      bgVar,
      headerDark,
      headerTransform,
      cardClip,
      cardOpacity: Number(cardOpacity.toFixed(2)),
      cardPointer,
      fxBox: fxRect
        ? {
            cx: Math.round(fxRect.left + fxRect.width / 2),
            cy: Math.round(fxRect.top + fxRect.height / 2),
            top: Math.round(fxRect.top),
            bottom: Math.round(fxRect.bottom),
          }
        : null,
      vw,
      vh,
      bandsOpacity: Number(bandsOpacity.toFixed(2)),
      row1X: Math.round(row1X),
      row2X: Math.round(row2X),
      lockupOpacity: Number(lockupOpacity.toFixed(2)),
      isFallbackFont,
      scriptOpacity: Number(scriptOpacity.toFixed(2)),
      scriptClip,
      realSigOpacity: Number(realSigOpacity.toFixed(2)),
      sigWordGapPx:
        realSigRect && wordRect ? Math.round(wordRect.top - realSigRect.bottom) : null,
      wordOpacity: Number(wordOpacity.toFixed(2)),
      aboutTop,
      scriptFontLoaded,
    };
  }, label);
}

async function wheelStepTo(page, targetY, stepSize = 110, settleMs = 40) {
  for (let i = 0; i < 60; i++) {
    const curY = await page.evaluate(() => window.scrollY);
    const diff = targetY - curY;
    if (Math.abs(diff) <= 35) break;
    const delta = Math.sign(diff) * Math.min(Math.abs(diff), stepSize);
    await page.mouse.wheel(0, delta);
    await page.waitForTimeout(20);
  }
  await page.waitForTimeout(settleMs);
}

async function runViewportProof(browser, name, viewport, isTouch = false) {
  const ctx = await browser.newContext({
    viewport,
    hasTouch: isTouch,
    isMobile: isTouch,
  });
  const page = await ctx.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(m.text());
  });
  page.on('pageerror', (e) => pageErrors.push(String(e)));

  await page.goto(BASE_URL, { waitUntil: 'load', timeout: 30000 });
  await Promise.race([
    page.evaluate(() => document.fonts?.ready),
    page.waitForTimeout(3000),
  ]);
  await page.waitForTimeout(800);

  const pinSpan = await getPinSpan(page);
  const stepSize = viewport.width < 768 ? 75 : 120;

  const forwardTiles = [];
  const reverseTiles = [];
  const metrics = [];

  for (const p of TARGET_PROGRESS) {
    const targetY = Math.round(pinSpan * p);
    const isSnapStop = p === 0 || p === 0.4 || p === 0.9 || p === 1.0;
    await wheelStepTo(page, targetY, stepSize, isSnapStop ? 650 : 35);
    const m = await collectMetrics(page, `fwd_${p.toFixed(1)}`);
    metrics.push(m);
    const buf = await page.screenshot({ type: 'jpeg', quality: 80 });
    fs.writeFileSync(path.join(OUT_DIR, `${name}_fwd_${p.toFixed(1)}.jpg`), buf);
    forwardTiles.push({
      label: `${name} FWD p=${p.toFixed(1)} (y=${m.scrollY})`,
      src: `data:image/jpeg;base64,${buf.toString('base64')}`,
    });
  }

  // Handoff into statement section (#about)
  await wheelStepTo(page, pinSpan + Math.round(viewport.height * 0.45), stepSize, 550);
  const aboutBuf = await page.screenshot({ type: 'jpeg', quality: 80 });
  forwardTiles.push({
    label: `${name} HANDOFF -> #about`,
    src: `data:image/jpeg;base64,${aboutBuf.toString('base64')}`,
  });

  // Reverse sweep 1.0 -> 0
  for (const p of [...TARGET_PROGRESS].reverse()) {
    const targetY = Math.round(pinSpan * p);
    const isSnapStop = p === 0 || p === 0.4 || p === 0.9 || p === 1.0;
    await wheelStepTo(page, targetY, stepSize, isSnapStop ? 650 : 35);
    const m = await collectMetrics(page, `rev_${p.toFixed(1)}`);
    metrics.push(m);
    const buf = await page.screenshot({ type: 'jpeg', quality: 80 });
    fs.writeFileSync(path.join(OUT_DIR, `${name}_rev_${p.toFixed(1)}.jpg`), buf);
    reverseTiles.push({
      label: `${name} REV p=${p.toFixed(1)} (y=${m.scrollY})`,
      src: `data:image/jpeg;base64,${buf.toString('base64')}`,
    });
  }

  // Verify ScrollTrigger snap stops [0, 0.40, 0.92]
  await wheelStepTo(page, Math.round(pinSpan * 0.34), stepSize, 1000);
  const snapAt04 = await getHeroProgress(page, pinSpan);

  await wheelStepTo(page, Math.round(pinSpan * 0.85), stepSize, 1000);
  const snapAt092 = await getHeroProgress(page, pinSpan);

  await wheelStepTo(page, 0, stepSize, 1000);
  const snapAt0 = await getHeroProgress(page, pinSpan);

  await ctx.close();

  return {
    name,
    viewport,
    pinSpan,
    snapCheck: {
      snapAt04: Number(snapAt04.toFixed(2)),
      snapAt092: Number(snapAt092.toFixed(2)),
      snapAt0: Number(snapAt0.toFixed(2)),
    },
    forwardTiles,
    reverseTiles,
    metrics,
    consoleErrors,
    pageErrors,
  };
}

async function buildSheet(browser, title, sections, outFile, cols = 4) {
  const page = await browser.newPage({ viewport: { width: 1600, height: 100 } });
  const bodyHtml = sections
    .map(
      (sec) => `
      <h2>${sec.heading}</h2>
      <div class="grid" style="grid-template-columns:repeat(${sec.cols || cols}, minmax(0, 1fr))">
        ${sec.tiles
          .map(
            (t) => `<div class="tile"><div class="lbl">${t.label}</div><img src="${t.src}"/></div>`
          )
          .join('')}
      </div>
    `
    )
    .join('');

  const html = `<!doctype html><html><head><style>
    *{box-sizing:border-box;margin:0;padding:0}
    body{background:#0e0f0c;color:#f6f6f0;font-family:system-ui,sans-serif;padding:20px}
    h1{font-size:18px;color:#c8ff2e;margin-bottom:14px;text-transform:uppercase;letter-spacing:0.06em}
    h2{font-size:13px;color:#c8ff2e;margin:16px 0 8px;text-transform:uppercase;letter-spacing:0.08em}
    .grid{display:grid;gap:8px}
    .tile{background:#161813;border:1px solid rgba(255,255,255,0.14);border-radius:5px;overflow:hidden}
    .lbl{font-size:10px;padding:4px 8px;background:#1e2119;color:#e8efe1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    img{display:block;width:100%;height:auto}
  </style></head><body><h1>${title}</h1>${bodyHtml}</body></html>`;

  await page.setContent(html, { waitUntil: 'domcontentloaded' });
  await page.evaluate(() =>
    Promise.all(
      Array.from(document.images).map((img) =>
        img.complete ? null : new Promise((r) => { img.onload = img.onerror = r; })
      )
    )
  );
  await page.screenshot({ path: outFile, type: 'jpeg', quality: 82, fullPage: true });
  await page.close();
}

async function main() {
  ensureDir(OUT_DIR);
  const vite = spawn(
    process.execPath,
    [path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), '--port', String(PORT), '--strictPort'],
    { cwd: ROOT, stdio: 'ignore' }
  );

  try {
    await waitForServer(`http://localhost:${PORT}/`);
    const browser = await chromium.launch({ headless: true });

    const shrinkFrames = await extractVideoFrames(
      browser,
      SHRINK_REF,
      [2.0, 3.3, 4.2, 5.5, 6.8, 8.2],
      'REF Lando'
    );
    const sigFrames = await extractVideoFrames(
      browser,
      SIG_REF,
      [0.2, 1.35, 1.85],
      'REF SigClip'
    );

    const desktop = await runViewportProof(browser, '1920x1080', { width: 1920, height: 1080 }, false);
    const mobile = await runViewportProof(browser, '390x844', { width: 390, height: 844 }, true);

    await buildSheet(
      browser,
      'Hero Exit Proof — Reference Frames + Desktop 1920x1080 (Forward & Reverse)',
      [
        { heading: 'Reference Video Frames (shrink-reference.mp4 & signature-intro-reference.mp4)', tiles: [...shrinkFrames, ...sigFrames], cols: 5 },
        { heading: 'Desktop 1920x1080 — Forward Scroll (0.0 -> 1.0 + Statement Handoff)', tiles: desktop.forwardTiles, cols: 4 },
        { heading: 'Desktop 1920x1080 — Reverse Scroll (1.0 -> 0.0)', tiles: desktop.reverseTiles, cols: 4 },
      ],
      path.join(ARTIFACT_DIR, 'hero_exit_proof_desktop.jpg'),
      4
    );

    await buildSheet(
      browser,
      'Hero Exit Proof — Mobile 390x844 (Forward & Reverse)',
      [
        { heading: 'Mobile 390x844 — Forward Scroll (0.0 -> 1.0 + Statement Handoff)', tiles: mobile.forwardTiles, cols: 6 },
        { heading: 'Mobile 390x844 — Reverse Scroll (1.0 -> 0.0)', tiles: mobile.reverseTiles, cols: 6 },
      ],
      path.join(ARTIFACT_DIR, 'hero_exit_proof_mobile.jpg'),
      6
    );

    await browser.close();

    console.log(
      JSON.stringify(
        {
          desktop: {
            pinSpan: desktop.pinSpan,
            snapCheck: desktop.snapCheck,
            consoleErrors: desktop.consoleErrors,
            pageErrors: desktop.pageErrors,
            metrics: desktop.metrics,
          },
          mobile: {
            pinSpan: mobile.pinSpan,
            snapCheck: mobile.snapCheck,
            consoleErrors: mobile.consoleErrors,
            pageErrors: mobile.pageErrors,
            metrics: mobile.metrics,
          },
        },
        null,
        2
      )
    );

    const anyErr =
      desktop.consoleErrors.length ||
      desktop.pageErrors.length ||
      mobile.consoleErrors.length ||
      mobile.pageErrors.length;
    if (anyErr) process.exitCode = 1;
  } finally {
    vite.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
