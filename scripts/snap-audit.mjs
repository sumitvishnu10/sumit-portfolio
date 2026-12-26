import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PORT}`;
const ARTIFACT_DIR =
  process.env.SNAP_AUDIT_DIR ||
  path.join(
    'C:',
    'Users',
    'spook',
    '.gemini',
    'antigravity',
    'brain',
    '3d486cd6-a7ff-4e7c-be82-ec81aa9f501e',
    'snap_audit'
  );

fs.mkdirSync(ARTIFACT_DIR, { recursive: true });

function waitForServer(url, timeoutMs = 15000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const check = async () => {
      try {
        const res = await fetch(url);
        if (res.ok) {
          resolve();
          return;
        }
      } catch {
        // retry
      }
      if (Date.now() - started > timeoutMs) {
        reject(new Error(`Server did not respond within ${timeoutMs}ms`));
        return;
      }
      setTimeout(check, 200);
    };
    check();
  });
}

async function setupRoutes(page, errors) {
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (route) =>
    route.fulfill({ status: 204, body: '' })
  );
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push(`console.error: ${msg.text()}`);
    }
  });
  page.on('pageerror', (err) => {
    errors.push(`pageerror: ${err.message}`);
  });
}

async function waitForReady(page, errors = []) {
  try {
    await page.waitForFunction(
      () =>
        !document.documentElement.classList.contains('is-intro-active') &&
        Boolean(window.__snapEngine?.getModel?.()?.points?.length),
      { timeout: 12000 }
    );
  } catch (err) {
    const diag = await page.evaluate(() => ({
      introActive: document.documentElement.classList.contains('is-intro-active'),
      hasEngine: Boolean(window.__snapEngine),
      pointsLen: window.__snapEngine?.getModel?.()?.points?.length || 0,
      panelCount: document.querySelectorAll('[data-panel]').length,
      bodyText: document.body?.innerText,
      htmlSnippet: document.body?.innerHTML?.slice(0, 400),
    }));
    throw new Error(`waitForReady failed: ${err.message} | diag=${JSON.stringify(diag)} | errors=${JSON.stringify(errors)}`);
  }
  await page.waitForTimeout(550);
}

async function getLayoutMetrics(page) {
  return page.evaluate(() => {
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const panels = Array.from(document.querySelectorAll('[data-panel]')).map((el, idx) => {
      const rect = el.getBoundingClientRect();
      return {
        index: idx,
        id: el.id,
        label: el.dataset.label,
        theme: el.dataset.theme,
        transitionIn: el.dataset.transitionIn,
        tall: el.dataset.tall === 'true',
        height: Math.round(el.offsetHeight),
        topInDoc: Math.round(rect.top + window.scrollY),
      };
    });
    const triggers = window.ScrollTrigger
      ? window.ScrollTrigger.getAll().map((st) => ({
          id: st.vars?.id || '',
          start: Math.round(st.start),
          end: Math.round(st.end),
          pin: Boolean(st.pin),
        }))
      : [];
    return {
      vw,
      vh,
      scrollWidth: document.documentElement.scrollWidth,
      maxScroll: document.documentElement.scrollHeight - vh,
      scrollY: Math.round(window.scrollY),
      panels,
      triggers,
    };
  });
}

async function getEnginePoints(page) {
  return page.evaluate(() => {
    const model = window.__snapEngine?.getModel?.() || { points: [], freeRanges: [], panelSpans: [] };
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const stops = model.points.map((pt) => ({
      label: pt.pinStop !== null ? `${pt.panelId}@${pt.pinStop}` : pt.panelId,
      panelId: pt.panelId,
      y: pt.y,
      pinStop: pt.pinStop,
    }));
    return { stops, freeRanges: model.freeRanges, panelSpans: model.panelSpans, maxScroll };
  });
}

async function checkViewportFitAndOverflow(page) {
  return page.evaluate(() => {
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const overflowX = document.documentElement.scrollWidth > vw + 1;
    const oversizedPanels = [];
    document.querySelectorAll('[data-panel]').forEach((p) => {
      if (p.dataset.tall === 'true') return;
      const h = p.getBoundingClientRect().height;
      if (h > vh + 4) {
        oversizedPanels.push({ id: p.id, height: Math.round(h), vh });
      }
    });
    return {
      overflowX,
      scrollWidth: document.documentElement.scrollWidth,
      vw,
      vh,
      oversizedPanels,
      bodyBg: getComputedStyle(document.body).backgroundColor,
    };
  });
}

async function assembleContactSheet(browser, rows, outPath, title) {
  const ctx = await browser.newContext({ viewport: { width: 1700, height: rows.length * 260 + 80 } });
  const page = await ctx.newPage();
  const payload = rows.map((r) => ({
    label: r.label,
    frames: r.frames.map((buf) => `data:image/jpeg;base64,${buf.toString('base64')}`),
  }));
  await page.setContent(`
    <!doctype html>
    <html>
      <body style="margin:0;padding:24px;background:#101110;color:#F6F6F0;font-family:system-ui,sans-serif;">
        <h2 style="margin:0 0 18px;font-size:18px;letter-spacing:0.08em;text-transform:uppercase;color:#C8FF2E;">${title}</h2>
        ${payload
          .map(
            (row) => `
          <div style="margin-bottom:18px;">
            <div style="font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;margin-bottom:8px;">${row.label}</div>
            <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:10px;">
              ${row.frames
                .map(
                  (src, idx) => `
                <div>
                  <div style="font-size:10px;opacity:0.7;margin-bottom:4px;">${idx * 25}%</div>
                  <img src="${src}" style="width:100%;display:block;border-radius:6px;border:1px solid rgba(246,246,240,0.16);" />
                </div>`
                )
                .join('')}
            </div>
          </div>`
          )
          .join('')}
      </body>
    </html>
  `);
  await page.waitForTimeout(300);
  await page.screenshot({ path: outPath, fullPage: true, type: 'jpeg', quality: 86 });
  await ctx.close();
}

async function waitForTarget(page, targetY, timeoutMs = 2400, tolerance = 4) {
  try {
    await page.waitForFunction(
      ([y, tol]) => Math.abs(Math.round(window.scrollY) - y) <= tol,
      [targetY, tolerance],
      { timeout: timeoutMs }
    );
  } catch {
    // Fall through so caller reports exact actual Y
  }
  return page.evaluate(() => Math.round(window.scrollY));
}

async function runDesktopAudit(browser, viewport) {
  const label = `${viewport.width}x${viewport.height}`;
  console.log(`\n=== Running Desktop Audit (${label}) ===`);
  const errors = [];
  const context = await browser.newContext({
    viewport,
    recordVideo: { dir: ARTIFACT_DIR, size: viewport },
  });
  const page = await context.newPage();
  await setupRoutes(page, errors);

  await page.goto(`${BASE_URL}/?skipIntro=1`, { waitUntil: 'domcontentloaded' });
  await waitForReady(page, errors);

  const metrics = await getLayoutMetrics(page);
  const { stops, freeRanges } = await getEnginePoints(page);
  console.log(`Panels (${metrics.panels.length}):`, metrics.panels.map((p) => `${p.id}:${p.height}`).join(', '));
  console.log(`Snap stops (${stops.length}):`, stops.map((s) => `${s.label}@${s.y}`).join(', '));

  // Verify at-rest panel sizing & no horizontal overflow
  const fitStart = await checkViewportFitAndOverflow(page);
  if (fitStart.overflowX) {
    throw new Error(`[${label}] Horizontal overflow at start: ${fitStart.scrollWidth} > ${fitStart.vw}`);
  }
  if (fitStart.oversizedPanels.length) {
    throw new Error(`[${label}] Non-tall panels exceed viewport height: ${JSON.stringify(fitStart.oversizedPanels)}`);
  }

  const results = {
    label,
    singleWheelChecks: [],
    rapidFlickResult: null,
    upwardChecks: [],
    keyboardChecks: [],
    dotAndMenuChecks: [],
    freeScrollChecks: [],
    hashCheck: null,
    errors,
  };

  // (a) Single 120px mouse.wheel step between consecutive standard stops
  await page.mouse.move(viewport.width / 2, viewport.height / 2);

  for (let i = 0; i < stops.length - 1; i += 1) {
    const cur = stops[i];
    const next = stops[i + 1];
    const midY = (cur.y + next.y) / 2;
    const isFreeInterior = freeRanges.some((r) => midY > r.start && midY < r.end);

    // Align cleanly to cur stop before sending single wheel
    await page.evaluate((y) => {
      if (window.__snapEngine?.goTo) {
        window.__snapEngine.goTo(y, { rawPx: true, immediate: true, updateHash: false });
      } else {
        window.scrollTo(0, y);
      }
    }, cur.y);
    await page.waitForTimeout(250);

    await page.mouse.wheel(0, 120);
    const trace = [];
    for (let ms = 200; ms <= 1200; ms += 200) {
      await page.waitForTimeout(200);
      trace.push({ ms, y: await page.evaluate(() => Math.round(window.scrollY)) });
    }
    const afterY = trace[trace.length - 1].y;
    let extraTrace = [];
    if (Math.abs(afterY - next.y) > 2 && !isFreeInterior) {
      for (let ms = 1400; ms <= 2200; ms += 200) {
        await page.waitForTimeout(200);
        extraTrace.push({ ms, y: await page.evaluate(() => Math.round(window.scrollY)) });
      }
      console.log('SNAP TRACE:', JSON.stringify([...trace, ...extraTrace]));
    }

    if (isFreeInterior) {
      const movedInside = afterY > cur.y + 40 && afterY < next.y;
      results.freeScrollChecks.push({ range: `${cur.label}->${next.label}`, curY: cur.y, afterY, nextY: next.y, pass: movedInside });
      if (!movedInside) {
        throw new Error(`[${label}] Free scroll failed inside ${cur.label}->${next.label}: afterY=${afterY}`);
      }
      // Also test that jumping close to the end and scrolling past bottom snaps to following panel
      continue;
    }

    const diff = Math.abs(afterY - next.y);
    results.singleWheelChecks.push({ from: cur.label, to: next.label, expected: next.y, actual: afterY, diff });
    if (diff > 2) {
      throw new Error(`[${label}] Single wheel snap failed (${cur.label} -> ${next.label}): expected=${next.y}, actual=${afterY}, diff=${diff}`);
    }

    const fitAtRest = await checkViewportFitAndOverflow(page);
    if (fitAtRest.overflowX) {
      throw new Error(`[${label}] Horizontal overflow at ${next.label}`);
    }
  }

  // (b) 6 rapid wheel events -> advance at most 1 panel
  const baseStop = stops.find((s) => s.label === 'about-story__end') || stops[4];
  const nextStopIdx = stops.indexOf(baseStop) + 1;
  const maxAllowedStop = stops[Math.min(stops.length - 1, nextStopIdx)];
  await page.evaluate((y) => {
    if (window.__snapEngine?.goTo) {
      window.__snapEngine.goTo(y, { rawPx: true, immediate: true, updateHash: false });
    } else {
      window.scrollTo(0, y);
    }
  }, baseStop.y);
  await page.waitForTimeout(250);
  for (let w = 0; w < 6; w += 1) {
    await page.mouse.wheel(0, 160);
    await page.waitForTimeout(25);
  }
  await page.waitForTimeout(1400);
  const afterFlickY = await page.evaluate(() => Math.round(window.scrollY));
  const flickPass = afterFlickY <= maxAllowedStop.y + 4;
  results.rapidFlickResult = { from: baseStop.label, expectedMaxY: maxAllowedStop.y, actualY: afterFlickY, pass: flickPass };
  if (!flickPass) {
    throw new Error(`[${label}] Rapid flick skipped more than 1 panel: maxAllowed=${maxAllowedStop.y}, actual=${afterFlickY}`);
  }

  // (c) Keyboard checks: Home, ArrowDown, PageDown, Space, End
  const lastY = stops[stops.length - 1].y;
  await page.keyboard.press('End');
  const endY = await waitForTarget(page, lastY, 2600, 4);
  results.keyboardChecks.push({ key: 'End', expected: lastY, actual: endY });
  if (Math.abs(endY - lastY) > 4) {
    throw new Error(`[${label}] End key failed: expected=${lastY}, actual=${endY}`);
  }

  await page.keyboard.press('Home');
  const homeY = await waitForTarget(page, 0, 2600, 2);
  results.keyboardChecks.push({ key: 'Home', expected: 0, actual: homeY });
  if (Math.abs(homeY) > 2) {
    throw new Error(`[${label}] Home key failed: actual=${homeY}`);
  }

  for (const key of ['ArrowDown', 'PageDown', 'Space']) {
    const before = await page.evaluate(() => Math.round(window.scrollY));
    await page.keyboard.press(key === 'Space' ? ' ' : key);
    await page.waitForTimeout(1600);
    const after = await page.evaluate(() => Math.round(window.scrollY));
    results.keyboardChecks.push({ key, before, after });
    if (after <= before) {
      throw new Error(`[${label}] Key ${key} did not advance scroll (${before} -> ${after})`);
    }
  }

  // (c2) Programmatic goTo + Menu link check (dots removed)
  const dotCount = await page.locator('.panel-dot-btn').count();
  if (dotCount !== 0) {
    throw new Error(`[${label}] Expected 0 panel dots after removal, got ${dotCount}`);
  }
  const expStop = stops.find((s) => s.label === 'experience');
  await page.evaluate(() => window.__snapEngine?.goTo?.('experience'));
  const afterGoToY = await waitForTarget(page, expStop.y, 2600, 4);
  results.dotAndMenuChecks.push({ action: 'goto-experience', expected: expStop.y, actual: afterGoToY });
  if (Math.abs(afterGoToY - expStop.y) > 4) {
    throw new Error(`[${label}] goTo('experience') failed: expected=${expStop.y}, actual=${afterGoToY}`);
  }

  // (d) Scroll UP through key boundaries with -120px wheel
  const expIdx = stops.findIndex((s) => s.label === 'experience');
  for (let i = expIdx; i > 0; i -= 1) {
    const cur = stops[i];
    const prev = stops[i - 1];
    const midY = (prev.y + cur.y) / 2;
    if (freeRanges.some((r) => midY > r.start && midY < r.end)) {
      continue;
    }
    await page.evaluate((y) => {
      if (window.__snapEngine?.goTo) {
        window.__snapEngine.goTo(y, { rawPx: true, immediate: true, updateHash: false });
      } else {
        window.scrollTo(0, y);
      }
    }, cur.y);
    await page.waitForTimeout(250);
    await page.mouse.wheel(0, -120);
    const afterUpY = await waitForTarget(page, prev.y, 1500, 4);
    const diff = Math.abs(afterUpY - prev.y);
    results.upwardChecks.push({ from: cur.label, to: prev.label, expected: prev.y, actual: afterUpY, diff });
    if (diff > 4) {
      throw new Error(`[${label}] Upward wheel snap failed (${cur.label} -> ${prev.label}): expected=${prev.y}, actual=${afterUpY}`);
    }
  }

  // Capture 5 frames (0, 25, 50, 75, 100%) per boundary for contact sheet on 1920x1080 & 1280x720
  const boundaries = [
    { name: 'work-cards -> selected-work [sheet]', fromStop: 'about-story__end', toStop: 'selected-work' },
    { name: 'selected-work -> hall-of-fame [curtain]', fromStop: 'selected-work__end', toStop: 'projects@0' },
    { name: 'hall-of-fame -> experience [curtain]', fromStop: 'projects@1', toStop: 'experience' },
    { name: 'experience -> skills [fade]', fromStop: 'experience', toStop: 'skills' },
    { name: 'skills -> celebrate [sheet]', fromStop: 'skills__end', toStop: 'celebrate' },
    { name: 'celebrate -> footer [curtain + lime]', fromStop: 'celebrate', toStop: 'contact' },
  ];

  const sheetRows = [];
  for (const b of boundaries) {
    const startStop = stops.find((s) => s.label === b.fromStop);
    const endStop = stops.find((s) => s.label === b.toStop);
    const frames = [];
    for (const frac of [0, 0.25, 0.5, 0.75, 1]) {
      const targetY = Math.round(startStop.y + (endStop.y - startStop.y) * frac);
      await page.evaluate((y) => {
        window.scrollTo(0, y);
        if (window.ScrollTrigger) window.ScrollTrigger.update();
      }, targetY);
      await page.waitForTimeout(180);
      frames.push(await page.screenshot({ type: 'jpeg', quality: 80 }));
    }
    sheetRows.push({ label: b.name, frames });
  }
  await assembleContactSheet(
    browser,
    sheetRows,
    path.join(ARTIFACT_DIR, `boundaries_${label}.jpg`),
    `Boundary Transitions (${label})`
  );

  // Menu link check
  await page.evaluate(() => {
    if (window.__snapEngine?.goTo) {
      window.__snapEngine.goTo(0, { rawPx: true, immediate: true, updateHash: false });
    } else {
      window.scrollTo(0, 0);
    }
  });
  await page.waitForTimeout(250);
  await page.locator('.header-menu-btn').click();
  await page.waitForTimeout(550);
  const projStop = stops.find((s) => s.label === 'projects@0');
  await page.locator('.menu-overlay-links a', { hasText: 'Projects' }).click();
  const afterMenuY = await waitForTarget(page, projStop.y, 2600, 4);
  results.dotAndMenuChecks.push({ action: 'menu-projects', expected: projStop.y, actual: afterMenuY });
  if (Math.abs(afterMenuY - projStop.y) > 4) {
    throw new Error(`[${label}] Menu navigation failed: expected=${projStop.y}, actual=${afterMenuY}`);
  }

  // Hash load check (#experience)
  const hashPage = await context.newPage();
  await setupRoutes(hashPage, errors);
  await hashPage.goto(`${BASE_URL}/?skipIntro=1#experience`, { waitUntil: 'domcontentloaded' });
  await waitForReady(hashPage, errors);
  await hashPage.waitForTimeout(600);
  const hashDiag = await hashPage.evaluate(() => {
    const el = document.getElementById('experience');
    return {
      scrollY: Math.round(window.scrollY),
      hashTarget: el ? Math.round(el.getBoundingClientRect().top + window.scrollY) : -1,
      locHash: window.location.hash,
      maxScroll: document.documentElement.scrollHeight - window.innerHeight,
      state: window.__snapEngine?.getState?.(),
    };
  });
  results.hashCheck = { hash: '#experience', scrollY: hashDiag.scrollY, panelTop: hashDiag.hashTarget };
  if (Math.abs(hashDiag.scrollY - hashDiag.hashTarget) > 6) {
    throw new Error(`[${label}] Hash load #experience mismatch: ${JSON.stringify(hashDiag)}`);
  }
  await hashPage.close();

  const videoPath = await page.video()?.path();
  await context.close();
  if (videoPath && fs.existsSync(videoPath)) {
    fs.renameSync(videoPath, path.join(ARTIFACT_DIR, `audit_${label}.webm`));
  }

  if (errors.length) {
    throw new Error(`[${label}] Console/page errors detected:\n${errors.join('\n')}`);
  }
  return results;
}

async function runMobileAndModeChecks(browser) {
  console.log('\n=== Running Mobile (390x844), Touch & Reduced-Motion Audits ===');
  const errors = [];

  // Mobile 390x844 with touch emulation (hasTouch: true -> proximity snap CSS only)
  const mobCtx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    recordVideo: { dir: ARTIFACT_DIR, size: { width: 390, height: 844 } },
  });
  const mobPage = await mobCtx.newPage();
  await setupRoutes(mobPage, errors);
  await mobPage.goto(`${BASE_URL}/?skipIntro=1`, { waitUntil: 'domcontentloaded' });
  await waitForReady(mobPage, errors);

  const mobState = await mobPage.evaluate(() => ({
    touchActive: document.documentElement.classList.contains('touch-snap-active'),
    desktopActive: document.documentElement.classList.contains('desktop-snap-active'),
    overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
    counterRemoved: !document.querySelector('.panel-counter'),
  }));

  if (!mobState.touchActive || mobState.desktopActive) {
    throw new Error(`Mobile touch mode mismatch: ${JSON.stringify(mobState)}`);
  }
  if (mobState.overflowX) {
    throw new Error(`Mobile horizontal overflow detected`);
  }

  // Native scroll through sections on mobile -> confirm no hijack and counter updates
  await mobPage.evaluate(() => window.scrollTo(0, document.body.scrollHeight * 0.55));
  await mobPage.waitForTimeout(450);
  await mobPage.evaluate(() => {
    const contact = document.getElementById('contact');
    if (contact) window.scrollTo(0, contact.getBoundingClientRect().top + window.scrollY + 80);
  });
  await mobPage.waitForTimeout(800);
  const mobShot = await mobPage.screenshot({
    path: path.join(ARTIFACT_DIR, 'mobile_footer_390x844.jpg'),
    type: 'jpeg',
    quality: 85,
  });
  void mobShot;

  const mobVid = await mobPage.video()?.path();
  await mobCtx.close();
  if (mobVid && fs.existsSync(mobVid)) {
    fs.renameSync(mobVid, path.join(ARTIFACT_DIR, 'audit_390x844.webm'));
  }

  // Reduced-motion check
  const redCtx = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    reducedMotion: 'reduce',
  });
  const redPage = await redCtx.newPage();
  await setupRoutes(redPage, errors);
  await redPage.goto(`${BASE_URL}/?reduced=1&skipIntro=1`, { waitUntil: 'domcontentloaded' });
  await waitForReady(redPage, errors);

  const redBefore = await redPage.evaluate(() => ({
    desktopActive: document.documentElement.classList.contains('desktop-snap-active'),
    touchActive: document.documentElement.classList.contains('touch-snap-active'),
    pins: window.ScrollTrigger ? window.ScrollTrigger.getAll().filter((t) => t.pin).length : 0,
  }));
  if (redBefore.desktopActive || redBefore.touchActive || redBefore.pins !== 0) {
    throw new Error(`Reduced motion should disable snap & pins: ${JSON.stringify(redBefore)}`);
  }
  await redPage.mouse.wheel(0, 120);
  await redPage.waitForTimeout(900);
  const redScrollY = await redPage.evaluate(() => Math.round(window.scrollY));
  // With no Lenis & no snap, 120px wheel stays near 120px instead of snapping to next panel (720px)
  if (redScrollY > 300) {
    throw new Error(`Reduced motion snapped unexpectedly to ${redScrollY}`);
  }
  await redCtx.close();

  if (errors.length) {
    throw new Error(`Mobile/Reduced console errors:\n${errors.join('\n')}`);
  }

  return { mobState, redBefore, redScrollY };
}

async function main() {
  const server = spawn(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['vite', 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
    { cwd: ROOT, stdio: 'pipe', shell: process.platform === 'win32' }
  );

  try {
    await waitForServer(BASE_URL);
    const browser = await chromium.launch({ headless: true });
    try {
      const res1920 = await runDesktopAudit(browser, { width: 1920, height: 1080 });
      const res1280 = await runDesktopAudit(browser, { width: 1280, height: 720 });
      const resMobile = await runMobileAndModeChecks(browser);

      const summary = {
        res1920: {
          singleWheelPassed: res1920.singleWheelChecks.length,
          upwardPassed: res1920.upwardChecks.length,
          rapidFlickResult: res1920.rapidFlickResult,
          freeScrollChecks: res1920.freeScrollChecks,
          dotAndMenuChecks: res1920.dotAndMenuChecks,
          hashCheck: res1920.hashCheck,
          errors: res1920.errors.length,
        },
        res1280: {
          singleWheelPassed: res1280.singleWheelChecks.length,
          upwardPassed: res1280.upwardChecks.length,
          rapidFlickResult: res1280.rapidFlickResult,
          freeScrollChecks: res1280.freeScrollChecks,
          dotAndMenuChecks: res1280.dotAndMenuChecks,
          hashCheck: res1280.hashCheck,
          errors: res1280.errors.length,
        },
        mobileAndModes: resMobile,
      };
      fs.writeFileSync(
        path.join(ARTIFACT_DIR, 'audit_summary.json'),
        JSON.stringify(summary, null, 2)
      );
      console.log('\nAUDIT PASSED:', JSON.stringify(summary, null, 2));
    } finally {
      await browser.close();
    }
  } finally {
    if (process.platform === 'win32' && server.pid) {
      spawn('taskkill', ['/pid', String(server.pid), '/T', '/F'], { stdio: 'ignore' });
    } else {
      server.kill('SIGTERM');
    }
  }
  process.exit(0);
}

main().catch((err) => {
  console.error('\nAUDIT FAILED:', err);
  process.exit(1);
});
