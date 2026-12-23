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
  'f97f5244-d966-423f-bb43-d78b44237e1c'
);
const PORT = 5196;
const BASE_URL = `http://localhost:${PORT}/?fx=1`;

const args = process.argv.slice(2);
const stepName = args[0] || 'step';
const targetIds = args.slice(1).length ? args.slice(1) : ['home', 'about'];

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
  throw new Error('Server timeout');
}

async function main() {
  const vite = spawn(
    process.execPath,
    [path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), '--port', String(PORT), '--strictPort'],
    { cwd: ROOT, stdio: 'ignore' }
  );

  try {
    await waitForServer(`http://localhost:${PORT}/`);
    const browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } });
    await ctx.addInitScript(() => {
      try {
        sessionStorage.setItem('sumit-preloader-done', '1');
      } catch {
        // ignore
      }
    });
    const page = await ctx.newPage();
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
      route.fulfill({ status: 200, contentType: 'text/css', body: '' })
    );
    const errors = [];
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text());
    });
    page.on('pageerror', (e) => errors.push(String(e)));

    await page.goto(BASE_URL, { waitUntil: 'load', timeout: 60000 });
    await page.evaluate(() => document.fonts?.ready);
    await page.waitForTimeout(700);

    const tiles = [];
    for (const id of targetIds) {
      const rect = await page.evaluate((secId) => {
        const el = document.getElementById(secId);
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { top: r.top + window.scrollY, height: r.height };
      }, id);
      if (!rect) continue;

      for (const pct of [0.15, 0.55, 0.9]) {
        const y = Math.round(rect.top + rect.height * pct);
        await page.evaluate((pos) => window.scrollTo(0, pos), y);
        await page.waitForTimeout(420);
        const buf = await page.screenshot({ type: 'jpeg', quality: 82 });
        tiles.push({
          label: `${id} (${Math.round(pct * 100)}%)`,
          src: `data:image/jpeg;base64,${buf.toString('base64')}`,
        });
      }
    }

    const overflow = await page.evaluate(
      () => Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
    );

    // Build single-step contact sheet
    const sheet = await browser.newPage({ viewport: { width: 1280, height: 100 } });
    const html = `<!doctype html><html><head><style>
      *{box-sizing:border-box;margin:0;padding:0}
      body{background:#0e0f0c;color:#f6f6f0;font-family:system-ui,sans-serif;padding:16px}
      h1{font-size:15px;color:#c8ff2e;margin-bottom:10px;text-transform:uppercase}
      .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
      .tile{background:#161813;border:1px solid rgba(255,255,255,0.12);border-radius:4px;overflow:hidden}
      .lbl{font-size:11px;padding:4px 8px;background:#1e2119}
      img{display:block;width:100%}
    </style></head><body><h1>${stepName} — overflow:${overflow}px errors:${errors.length}</h1>
    <div class="grid">${tiles.map((t) => `<div class="tile"><div class="lbl">${t.label}</div><img src="${t.src}"/></div>`).join('')}</div></body></html>`;
    await sheet.setContent(html, { waitUntil: 'load' });
    const outFile = path.join(ARTIFACT_DIR, `proof_${stepName}.jpg`);
    await sheet.screenshot({ path: outFile, type: 'jpeg', quality: 85, fullPage: true });
    await browser.close();

    console.log(JSON.stringify({ stepName, overflow, errors, outFile }));
    if (overflow > 0 || errors.length > 0) process.exitCode = 1;
  } finally {
    vite.kill();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
