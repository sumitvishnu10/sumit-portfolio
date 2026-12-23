import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import fs from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const ARTIFACT_DIR =
  'C:\\Users\\spook\\.gemini\\antigravity\\brain\\f97f5244-d966-423f-bb43-d78b44237e1c';
const TIMESTAMPS = [0, 0.5, 1.0, 1.25, 1.5, 2.25, 2.6, 3.0, 3.5];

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
      return { url: candidate, proc: null };
    }
  }
  const viteBin = path.resolve('node_modules', 'vite', 'bin', 'vite.js');
  const proc = spawn(process.execPath, [viteBin, '--port', '5173', '--host', '127.0.0.1'], {
    stdio: ['ignore', 'pipe', 'pipe'],
    windowsHide: true,
  });
  let detectedUrl = null;
  const handleOut = (chunk) => {
    const ansiRegex = new RegExp(`${String.fromCharCode(27)}\\[[0-9;]*m`, 'g');
    const txt = chunk.toString().replace(ansiRegex, '');
    const m = txt.match(/https?:\/\/(?:127\.0\.0\.1|localhost):\d+/);
    if (m) detectedUrl = m[0];
  };
  proc.stdout.on('data', handleOut);
  proc.stderr.on('data', handleOut);
  const deadline = Date.now() + 20000;
  while (Date.now() < deadline) {
    const checkUrl = detectedUrl || 'http://127.0.0.1:5173';
    if (await isServerUp(checkUrl)) return { url: checkUrl, proc };
    await new Promise((r) => setTimeout(r, 250));
  }
  proc.kill();
  throw new Error('Timed out waiting for Vite');
}

async function main() {
  const outDir = path.resolve('audit', 'hero-proof');
  const videoDir = path.join(outDir, 'video');
  await fs.rm(outDir, { recursive: true, force: true });
  await fs.mkdir(videoDir, { recursive: true });

  const { url, proc } = await ensureViteServer();
  const browser = await chromium.launch({ headless: true });

  try {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      recordVideo: { dir: videoDir, size: { width: 1280, height: 720 } },
    });
    const page = await context.newPage();

    await page.addInitScript(() => {
      try {
        sessionStorage.setItem('sv_preloaded', '1');
      } catch {
        // ignore
      }
    });

    await page.goto(`${url}/?fx=1`, { waitUntil: 'load', timeout: 30000 });
    await page.evaluate(() => document.fonts?.ready);

    // Wait for HeroSwap controller to mount & record one full 4.5s live cycle
    await page.waitForFunction(() => Boolean(window.__heroSwapTl), { timeout: 10000 });
    const startMs = Date.now();

    // Capture exact live keyframes at requested loop timestamps too
    for (const tSec of TIMESTAMPS) {
      const targetMs = startMs + Math.round(tSec * 1000);
      const waitMs = Math.max(0, targetMs - Date.now());
      if (waitMs > 0) await page.waitForTimeout(waitMs);
      await page.screenshot({
        path: path.join(outDir, `live_${tSec.toFixed(2)}s.png`),
      });
    }

    await page.waitForTimeout(800);
    const video = page.video();
    await context.close();
    const videoPath = await video.path();
    const targetWebm = path.join(outDir, 'hero-loop-1280x720.webm');
    await fs.copyFile(videoPath, targetWebm);

    // Also render deterministic storyboard sweep across 0..3.5s
    const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    const p2 = await ctx2.newPage();
    await p2.addInitScript(() => {
      try {
        sessionStorage.setItem('sv_preloaded', '1');
      } catch {
        // ignore
      }
    });
    await p2.goto(`${url}/?fx=1`, { waitUntil: 'load', timeout: 30000 });
    await p2.waitForFunction(() => Boolean(window.__heroSwapTl?.renderAtReferenceTime), { timeout: 10000 });

    for (const tSec of TIMESTAMPS) {
      await p2.evaluate((t) => window.__heroSwapTl.renderAtReferenceTime(t), tSec);
      await p2.waitForTimeout(80);
      await p2.screenshot({
        path: path.join(outDir, `ref_${tSec.toFixed(2)}s.png`),
      });
    }
    await ctx2.close();
    console.log('Video + frames captured in', outDir);
    console.log('Artifact contact sheet target dir:', ARTIFACT_DIR);
  } finally {
    await browser.close();
    if (proc) proc.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
