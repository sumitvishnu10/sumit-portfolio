import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

async function ensureVite(port = 5188) {
  const viteBin = path.resolve('node_modules', 'vite', 'bin', 'vite.js');
  const proc = spawn(process.execPath, [viteBin, '--port', String(port), '--host', '127.0.0.1'], {
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  const url = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(url);
      if (r.ok) return { url, proc };
    } catch {
      // wait
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  proc.kill();
  throw new Error('Vite startup timeout');
}

async function main() {
  const outDir = path.resolve('audit', 'hero-hover');
  await fs.rm(outDir, { recursive: true, force: true });
  await fs.mkdir(outDir, { recursive: true });

  const { url, proc } = await ensureVite(5188);
  const browser = await chromium.launch({ headless: true });

  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();

    const errors = [];
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
      route.fulfill({ status: 200, contentType: 'text/css', body: '' })
    );
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(err.message));

    await page.addInitScript(() => {
      try {
        sessionStorage.setItem('sv_preloaded', '1');
      } catch {
        // ignore
      }
    });

    await page.goto(`${url}/?skipIntro=1`, { waitUntil: 'load', timeout: 30000 });
    await page.evaluate(() => document.fonts?.ready);
    await page.waitForFunction(() => Boolean(window.__heroSwapTl), { timeout: 10000 });
    await page.waitForTimeout(1600);

    // 1. Resting state off figure and off magnetic header links
    await page.mouse.move(40, 260);
    await page.waitForTimeout(300);
    const restState = await page.evaluate(() => ({
      ...window.__heroSwapTl.getState(),
      hasWebGLCanvas: Boolean(document.querySelector('canvas.hero-fx-gl')),
    }));
    await page.screenshot({ path: path.join(outDir, '01-rest-portrait.png') });
    console.log('Rest:', JSON.stringify(restState));

    // 2. Real mouse hover enter onto center face/chest -> fast & smooth wrap to Moon Knight
    await page.mouse.move(640, 360, { steps: 6 });
    await page.waitForTimeout(520);
    const holdState = await page.evaluate(() => window.__heroSwapTl.getState());
    if (!holdState.hovered || holdState.progress < 0.99) {
      throw new Error(`Fast hover wrap did not settle in 520ms: ${JSON.stringify(holdState)}`);
    }
    await page.screenshot({ path: path.join(outDir, '02-hover-moonknight.png') });
    console.log('Hover hold (520ms):', JSON.stringify(holdState));

    // 3. Real mouse leave -> fast & smooth smoke & ribbons dissolve back to portrait
    await page.mouse.move(40, 160, { steps: 6 });
    await page.waitForTimeout(600);
    const endState = await page.evaluate(() => window.__heroSwapTl.getState());
    if (endState.hovered || endState.progress > 0.01) {
      throw new Error(`Fast leave smoke did not restore in 600ms: ${JSON.stringify(endState)}`);
    }
    await page.screenshot({ path: path.join(outDir, '03-leave-restored.png') });
    console.log('Leave restored (600ms):', JSON.stringify(endState));

    // 3b. Rapid mid-flight interrupt test (enter 160ms -> leave 120ms -> enter 550ms)
    await page.mouse.move(640, 360);
    await page.waitForTimeout(160);
    await page.mouse.move(40, 120);
    await page.waitForTimeout(120);
    await page.mouse.move(640, 360);
    await page.waitForTimeout(550);
    const interruptState = await page.evaluate(() => window.__heroSwapTl?.getState?.());
    console.log('Rapid interrupt hover state:', JSON.stringify(interruptState));
    if (!interruptState || !interruptState.hovered || interruptState.progress < 0.99) {
      throw new Error(`Rapid interrupt check failed: ${JSON.stringify(interruptState)}`);
    }
    await page.mouse.move(40, 260);
    await page.waitForTimeout(760);

    // 4. Capture exact Wrap-In (styleMix 0), Full Mask (p 1), and Smoke-Out + Ribbons (styleMix 1) sequence
    const seq = [
      ['seq-01-wrap-strips.png', 0.28, 0, 0],
      ['seq-02-wrap-torso.png', 0.54, 0, 0],
      ['seq-03-wrap-hood.png', 0.78, 0, 0],
      ['seq-04-hold-moonknight.png', 1.0, 0, 0],
      ['seq-05-smoke-hood.png', 0.74, 1, 180],
      ['seq-06-smoke-ribbons.png', 0.44, 1, 320],
      ['seq-07-smoke-shirt.png', 0.16, 1, 460],
      ['seq-08-rest-clean.png', 0.0, 0, 0],
    ];
    for (const [fname, p, styleMix, extraWait] of seq) {
      await page.evaluate(([pr, sm]) => window.__heroSwapTl.setPreview(pr, sm), [p, styleMix]);
      await page.waitForTimeout(80 + extraWait);
      if (styleMix === 1) {
        await page.evaluate(([pr, sm]) => window.__heroSwapTl.setPreview(pr, sm), [p, styleMix]);
      }
      await page.screenshot({ path: path.join(outDir, fname) });
    }

    // 5. Mobile resize adaptability check (1280x720 -> 390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(300);
    await page.evaluate(() => window.__heroSwapTl.setPreview(0.62, 0));
    await page.waitForTimeout(100);
    const mobileCanvasBox = await page.evaluate(() => {
      const stage = document.querySelector('.hero-swap-wrap');
      const canvases = stage ? Array.from(stage.querySelectorAll('canvas')) : [];
      return canvases.map((c) => {
        const r = c.getBoundingClientRect();
        return { w: Math.round(r.width), h: Math.round(r.height), cw: c.width, ch: c.height };
      });
    });
    console.log('Mobile 390x844 hero canvas sizes:', JSON.stringify(mobileCanvasBox));
    if (!mobileCanvasBox.length || mobileCanvasBox.some((b) => b.w === 0 || b.h === 0 || b.cw === 0 || b.ch === 0)) {
      throw new Error(`Mobile resize canvas check failed: ${JSON.stringify(mobileCanvasBox)}`);
    }
    await page.screenshot({ path: path.join(outDir, 'mobile-390x844-wrap.png') });

    const localErrors = errors.filter((e) => !e.includes('ERR_NAME_NOT_RESOLVED'));
    console.log('Local JS/Console Errors (excluding offline google fonts):', localErrors);
    if (localErrors.length > 0) {
      throw new Error(`Console/page errors detected: ${JSON.stringify(localErrors)}`);
    }
    await context.close();
  } finally {
    await browser.close();
    proc.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
