import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import {
  gsap,
  useGSAP,
  ScrollTrigger,
  THEME_TOKENS,
  MOTION,
  easeInOutExpo,
  getQuery,
  shouldReduceMotion,
  setLenisInstance,
  registerEngineGoTo,
  refreshScrollTriggers,
} from '../../config/motion';

const pinnedRegistry = new Map();
const stateListeners = new Set();
const progressListeners = new Set();

let engineState = {
  panels: [],
  activeIndex: 0,
  settledIndex: 0,
  activeTheme: 'light',
  activeBg: 'topo',
  scrollProgress: 0,
  isPaused: false,
  isMenuOpen: false,
};

let activeLenis = null;
let settledSnapIdx = 0;
let isMenuPaused = false;
let snapModel = {
  points: [], // [{ y, progress, panelIndex, panelId, pinStop }]
  freeRanges: [], // [{ start, end }]
  panelSpans: [], // [{ id, index, label, theme, bg, transitionIn, tall, start, end, bottomSnap }]
  maxScroll: 1,
};

function notifyProgress(scrollProgress, scrollY) {
  engineState.scrollProgress = scrollProgress;
  progressListeners.forEach((fn) => {
    try {
      fn(scrollProgress, scrollY);
    } catch {
      // Ignore subscriber errors
    }
  });
}

function notifyState(partial = {}) {
  let changed = false;
  const keys = Object.keys(partial);
  for (let i = 0; i < keys.length; i += 1) {
    const k = keys[i];
    if (engineState[k] !== partial[k]) {
      changed = true;
      break;
    }
  }
  if (!changed) return;

  engineState = { ...engineState, ...partial };
  stateListeners.forEach((fn) => {
    try {
      fn(engineState);
    } catch {
      // Ignore subscriber errors so scroll state stays consistent
    }
  });
}

export function getEngineState() {
  return engineState;
}

export function subscribeEngineState(listener) {
  if (typeof listener !== 'function') return () => {};
  stateListeners.add(listener);
  listener(engineState);
  return () => {
    stateListeners.delete(listener);
  };
}

export function subscribeScrollProgress(listener) {
  if (typeof listener !== 'function') return () => {};
  progressListeners.add(listener);
  listener(engineState.scrollProgress, typeof window !== 'undefined' ? window.scrollY : 0);
  return () => {
    progressListeners.delete(listener);
  };
}

export function registerPinned({ id, start, end, snapPoints = [0, 1] }) {
  if (!id) return () => {};
  pinnedRegistry.set(id, { id, start, end, snapPoints });
  return () => {
    pinnedRegistry.delete(id);
  };
}

export function setMenuOverlayOpen(isOpen) {
  const open = Boolean(isOpen);
  isMenuPaused = open;
  if (activeLenis) {
    if (open) {
      activeLenis.stop();
    } else {
      activeLenis.start();
    }
  }
  notifyState({ isPaused: open, isMenuOpen: open });
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function resolveNumber(valOrFn, fallback = 0) {
  if (typeof valOrFn === 'function') {
    const res = valOrFn();
    return Number.isFinite(res) ? res : fallback;
  }
  return Number.isFinite(valOrFn) ? valOrFn : fallback;
}

function findNearestSnapIndex(y, points) {
  if (!points.length) return 0;
  let bestIdx = 0;
  let bestDist = Infinity;
  for (let i = 0; i < points.length; i += 1) {
    const d = Math.abs(points[i].y - y);
    if (d < bestDist) {
      bestDist = d;
      bestIdx = i;
    }
  }
  return bestIdx;
}

function updateHash(panelId) {
  if (typeof window === 'undefined' || !panelId) return;
  const nextHash = `#${panelId}`;
  if (window.location.hash !== nextHash) {
    try {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${nextHash}`);
    } catch {
      // Ignore restricted history environments
    }
  }
}

function findTargetY(target, options = {}) {
  const panels = snapModel.panelSpans;
  const offset = Number.isFinite(options.offset) ? options.offset : 0;

  if (typeof target === 'number') {
    if (Number.isInteger(target) && target >= 0 && target < panels.length && !options.rawPx) {
      const panel = panels[target];
      return { y: clamp(panel.start - offset, 0, snapModel.maxScroll), panel };
    }
    return { y: clamp(target - offset, 0, snapModel.maxScroll), panel: null };
  }

  const clean = String(target || '').replace(/^#/, '');
  if (!clean) return null;

  const exactPanel = panels.find((p) => p.id === clean);
  if (exactPanel) {
    if (typeof options.snapFraction === 'number') {
      const pin = pinnedRegistry.get(clean);
      if (pin) {
        const s = resolveNumber(pin.start, exactPanel.start);
        const e = resolveNumber(pin.end, exactPanel.start);
        const y = s + (e - s) * clamp(options.snapFraction, 0, 1);
        return { y: clamp(y - offset, 0, snapModel.maxScroll), panel: exactPanel };
      }
    }
    return { y: clamp(exactPanel.start - offset, 0, snapModel.maxScroll), panel: exactPanel };
  }

  // Handle nested IDs such as #split-titles, #opensource, #certifications
  const el = document.getElementById(clean);
  if (el) {
    const parentPanel = el.closest('[data-panel]');
    const parentId = parentPanel?.id;
    const panel = panels.find((p) => p.id === parentId) || null;
    if (panel && !panel.tall && Math.abs(el.getBoundingClientRect().top - parentPanel.getBoundingClientRect().top) < 40) {
      return { y: clamp(panel.start - offset, 0, snapModel.maxScroll), panel };
    }
    const elY = el.getBoundingClientRect().top + window.scrollY;
    return { y: clamp(elY - offset, 0, snapModel.maxScroll), panel };
  }

  return null;
}

export function goTo(idOrIndex, options = {}) {
  const resolved = findTargetY(idOrIndex, options);
  if (!resolved) return false;

  const { y, panel } = resolved;
  const reduced = shouldReduceMotion();
  const immediate = Boolean(options.immediate || reduced || options.duration === 0);
  const duration = immediate ? 0 : options.duration ?? MOTION.snapEngine.goToDuration;

  if (panel && options.updateHash !== false) {
    updateHash(panel.id);
  }

  const finish = () => {
    settledSnapIdx = findNearestSnapIndex(window.scrollY, snapModel.points);
    const activePanelIdx = panel
      ? panel.index
      : snapModel.points[settledSnapIdx]?.panelIndex ?? engineState.activeIndex;
    const activePanel = snapModel.panelSpans[activePanelIdx];
    notifyState({
      activeIndex: activePanelIdx,
      settledIndex: activePanelIdx,
      activeTheme: activePanel?.theme || engineState.activeTheme,
      activeBg: activePanel?.bg || engineState.activeBg,
    });
    if (typeof options.onComplete === 'function') {
      options.onComplete();
    }
  };

  if (immediate) {
    if (activeLenis && !reduced) {
      activeLenis.resize?.();
      activeLenis.scrollTo(y, { immediate: true, force: true });
    }
    window.scrollTo({ top: y, behavior: 'auto' });
    ScrollTrigger.update();
    finish();
    return true;
  }

  if (activeLenis && !reduced) {
    if (isMenuPaused) activeLenis.start();
    activeLenis.scrollTo(y, {
      duration,
      immediate,
      force: true,
      easing: easeInOutExpo,
      lock: true,
      onComplete: finish,
    });
    if (immediate) {
      finish();
    }
    return true;
  }

  window.scrollTo({
    top: y,
    behavior: immediate ? 'auto' : 'smooth',
  });
  if (immediate) {
    finish();
  } else {
    setTimeout(finish, 450);
  }
  return true;
}

function applyThemeTokens(themeName, instant = false) {
  const tokens = THEME_TOKENS[themeName];
  if (!tokens || typeof document === 'undefined') return;
  if (instant || shouldReduceMotion()) {
    gsap.set(document.body, tokens);
  } else {
    gsap.to(document.body, {
      ...tokens,
      duration: MOTION.theme.tweenDuration,
      ease: MOTION.theme.ease,
      overwrite: 'auto',
    });
  }
  document.documentElement.dataset.theme = themeName;
}

function getAdjacentNavigationTarget(direction) {
  const currentY = window.scrollY;
  const pts = snapModel.points;
  if (!pts.length) return null;

  // For HeroExit / tall panels / normal panels, navigate cleanly across snap points
  if (direction > 0) {
    for (let i = 0; i < pts.length; i += 1) {
      if (pts[i].y > currentY + 6) {
        return pts[i];
      }
    }
    return pts[pts.length - 1];
  }
  for (let i = pts.length - 1; i >= 0; i -= 1) {
    if (pts[i].y < currentY - 6) {
      return pts[i];
    }
  }
  return pts[0];
}

export function useScrollEngine(rootRef, preloaderDone = true) {
  const hashHandledRef = useRef(false);

  useEffect(() => {
    return registerEngineGoTo((target, opts) => goTo(target, opts));
  }, []);

  useGSAP(
    () => {
      const root = rootRef?.current || document.getElementById('main-content')?.parentElement || document;
      const panelEls = gsap.utils.toArray('[data-panel]', root);
      if (!panelEls.length) return undefined;

      const cfg = MOTION.snapEngine;
      const mm = gsap.matchMedia();

      // Track per-panel scroll measurements cleanly on normal document flow
      const panelTriggers = [];
      const boundaryTriggers = [];

      const rebuildModel = () => {
        const maxScroll = Math.max(1, ScrollTrigger.maxScroll(window) || document.documentElement.scrollHeight - window.innerHeight);
        const vh = window.innerHeight || 900;
        const tol = cfg.tallEdgeTolerance;
        const points = [];
        const freeRanges = [];
        const panelSpans = [];

        panelEls.forEach((el, idx) => {
          const id = el.id || `panel-${idx + 1}`;
          const theme = el.dataset.theme || 'light';
          const bg = el.dataset.bg || 'topo';
          const transitionIn = el.dataset.transitionIn || 'none';
          const label = el.dataset.label || id;
          const pinned = pinnedRegistry.get(id);
          const trig = panelTriggers[idx];

          const rawStart = pinned
            ? resolveNumber(pinned.start, trig?.start ?? 0)
            : trig
            ? trig.start
            : el.offsetTop;

          const start = clamp(Math.round(rawStart), 0, maxScroll);
          const elHeight = Math.round(el.offsetHeight || el.getBoundingClientRect().height || vh);
          const isExplicitTall = el.dataset.tall === 'true';
          const isTall = !pinned && (isExplicitTall || elHeight > vh + tol);

          let end = start + elHeight;
          let bottomSnap = start;

          if (pinned) {
            const pStart = clamp(Math.round(resolveNumber(pinned.start, start)), 0, maxScroll);
            const pEnd = clamp(Math.round(resolveNumber(pinned.end, start)), pStart, maxScroll);
            end = pEnd;

            const stops = (pinned.snapPoints || [0, 1]).slice().sort((a, b) => a - b);
            const stopYs = stops.map((s) => clamp(Math.round(pStart + (pEnd - pStart) * s), 0, maxScroll));

            stopYs.forEach((yVal, sIdx) => {
              points.push({
                y: yVal,
                progress: yVal / maxScroll,
                panelIndex: idx,
                panelId: id,
                pinStop: stops[sIdx],
              });
            });

            // If pinned declares only [0, 1] with span > tol*2, interior is free-scroll (e.g. Hall of Fame & Message)
            if (stops.length === 2 && stops[0] === 0 && stops[1] === 1 && pEnd - pStart > tol * 2) {
              freeRanges.push({ start: pStart + tol, end: pEnd - tol });
            }
          } else if (isTall) {
            const rawBottomSnap = trig && Number.isFinite(trig.end) && trig.end > start
              ? trig.end
              : start + Math.max(0, elHeight - vh);
            bottomSnap = clamp(Math.round(rawBottomSnap), start, maxScroll);
            points.push({
              y: start,
              progress: start / maxScroll,
              panelIndex: idx,
              panelId: id,
              pinStop: null,
            });
            if (bottomSnap - start > tol * 2) {
              freeRanges.push({ start: start + tol, end: bottomSnap - tol });
              points.push({
                y: bottomSnap,
                progress: bottomSnap / maxScroll,
                panelIndex: idx,
                panelId: `${id}__end`,
                pinStop: null,
              });
            }
          } else {
            points.push({
              y: start,
              progress: start / maxScroll,
              panelIndex: idx,
              panelId: id,
              pinStop: null,
            });
          }

          panelSpans.push({
            el,
            id,
            index: idx,
            label,
            theme,
            bg,
            transitionIn,
            tall: isTall,
            pinned: Boolean(pinned),
            height: elHeight,
            start,
            end,
            bottomSnap,
          });
        });

        // Deduplicate nearly identical points (within 4px)
        points.sort((a, b) => a.y - b.y);
        const deduped = [];
        points.forEach((pt) => {
          const prev = deduped[deduped.length - 1];
          if (!prev || Math.abs(pt.y - prev.y) > 4) {
            deduped.push({ ...pt, progress: pt.y / maxScroll });
          }
        });

        snapModel = {
          points: deduped,
          freeRanges,
          panelSpans,
          maxScroll,
        };

        // Sync sticky positions for sheet transitions without interfering with ScrollTrigger measurement
        panelSpans.forEach((span, idx) => {
          if (idx === 0) return;
          const prevSpan = panelSpans[idx - 1];
          if (span.transitionIn === 'sheet' && prevSpan && !prevSpan.pinned) {
            const topOffset = prevSpan.height > vh ? `calc(100svh - ${prevSpan.height}px)` : '0px';
            prevSpan.el.dataset.sheetSource = 'true';
            prevSpan.el.style.setProperty('--sheet-sticky-top', topOffset);
          }
        });

        settledSnapIdx = findNearestSnapIndex(window.scrollY, deduped);
        const activePanelIdx = findActivePanelIndex(window.scrollY, panelSpans);
        const activePanel = panelSpans[activePanelIdx] || panelSpans[0];

        notifyState({
          panels: panelSpans.map((p) => ({
            id: p.id,
            index: p.index,
            label: p.label,
            theme: p.theme,
            bg: p.bg,
          })),
          activeIndex: activePanelIdx,
          settledIndex: activePanelIdx,
          activeTheme: activePanel?.theme || 'light',
          activeBg: activePanel?.bg || 'topo',
        });
      };

      const findActivePanelIndex = (y, spans) => {
        if (!spans.length) return 0;
        const probe = y + window.innerHeight * 0.35;
        let active = 0;
        for (let i = 0; i < spans.length; i += 1) {
          if (spans[i].start <= probe) {
            active = i;
          }
        }
        return active;
      };

      // Measurement triggers (always created across modes so navigation/HUD/hash stay unified)
      panelEls.forEach((el, idx) => {
        const measureTrig = ScrollTrigger.create({
          id: `engine-panel-${idx}`,
          trigger: el,
          start: 'top top',
          end: 'bottom bottom',
          refreshPriority: -20,
          invalidateOnRefresh: true,
        });
        panelTriggers.push(measureTrig);

        // Theme tween on enter / enterBack (skipped for hero & about while dark->grey->light scrub runs)
        const themeName = el.dataset.theme || 'light';
        const bgKey = el.dataset.bg || 'topo';
        if (el.id !== 'home' && el.id !== 'about') {
          ScrollTrigger.create({
            id: `engine-theme-${el.id || idx}`,
            trigger: el,
            start: 'top 52%',
            end: idx === panelEls.length - 1 ? 'bottom top' : 'bottom 52%',
            refreshPriority: -25,
            onEnter: () => {
              applyThemeTokens(themeName);
              notifyState({ activeTheme: themeName, activeBg: bgKey });
            },
            onEnterBack: () => {
              applyThemeTokens(themeName);
              notifyState({ activeTheme: themeName, activeBg: bgKey });
            },
          });
        }
      });

      const onRefreshInit = () => {
        document.documentElement.classList.add('is-refreshing-scroll');
      };
      const onRefresh = () => {
        document.documentElement.classList.remove('is-refreshing-scroll');
        rebuildModel();
      };

      ScrollTrigger.addEventListener('refreshInit', onRefreshInit);
      ScrollTrigger.addEventListener('refresh', onRefresh);

      // Build boundary transitions on non-reduced viewports
      const setupBoundaryTransitions = () => {
        boundaryTriggers.length = 0;
        const trCfg = MOTION.transitions;

        panelEls.forEach((nextEl, idx) => {
          if (idx === 0) return;
          const prevEl = panelEls[idx - 1];
          const type = nextEl.dataset.transitionIn || 'none';
          if (type === 'none') return;

          nextEl.style.zIndex = String(10 + idx);
          if (!prevEl.style.zIndex) {
            prevEl.style.zIndex = String(10 + idx - 1);
          }

          if (type === 'sheet') {
            prevEl.style.transformOrigin = '50% 0%';
            nextEl.style.willChange = 'transform';
            const tl = gsap.timeline({
              scrollTrigger: {
                id: `boundary-sheet-${idx}`,
                trigger: nextEl,
                start: 'top bottom',
                end: 'top top',
                scrub: true,
                refreshPriority: -30,
                invalidateOnRefresh: true,
              },
            });
            tl.fromTo(
              prevEl,
              { scale: 1, y: '0vh', opacity: 1 },
              {
                scale: trCfg.sheet.prevScale,
                y: trCfg.sheet.prevY,
                opacity: trCfg.sheet.prevBrightness,
                ease: 'none',
              },
              0
            );
            boundaryTriggers.push(tl);
          } else if (type === 'curtain') {
            const c = trCfg.curtain;
            const shadowEl = nextEl.querySelector('.panel-curtain-shadow');
            nextEl.style.willChange = 'clip-path';
            const tl = gsap.timeline({
              scrollTrigger: {
                id: `boundary-curtain-${idx}`,
                trigger: nextEl,
                start: 'top bottom',
                end: 'top top',
                scrub: true,
                refreshPriority: -30,
                invalidateOnRefresh: true,
                onLeave: () => {
                  gsap.set(nextEl, { clipPath: 'none' });
                },
                onLeaveBack: () => {
                  gsap.set(nextEl, { clearProps: 'clipPath' });
                },
              },
            });
            tl.fromTo(
              nextEl,
              { clipPath: `ellipse(${c.rxFrom}% ${c.ryFrom}% at 50% 100%)` },
              { clipPath: `ellipse(${c.rxTo}% ${c.ryTo}% at 50% 100%)`, ease: 'none' },
              0
            );
            if (shadowEl) {
              tl.fromTo(
                shadowEl,
                { opacity: c.shadowOpacity, y: 0 },
                { opacity: 0, y: -12, ease: 'none' },
                0
              );
            }
            if (nextEl.id === 'contact') {
              const frameEl = nextEl.querySelector('.footer-viewport-frame');
              if (frameEl) {
                const bw = `${MOTION.footer.frameBorderWidth}px`;
                tl.fromTo(
                  frameEl,
                  { borderWidth: 0, opacity: 0 },
                  { borderWidth: bw, opacity: 1, ease: 'power2.out' },
                  0.35
                );
              }
            }
            boundaryTriggers.push(tl);
          } else if (type === 'fade') {
            const prevContent = prevEl.querySelector('[data-panel-content]') || prevEl;
            const nextContent = nextEl.querySelector('[data-panel-content]') || nextEl;
            const f = trCfg.fade;
            const tl = gsap.timeline({
              scrollTrigger: {
                id: `boundary-fade-${idx}`,
                trigger: nextEl,
                start: 'top bottom',
                end: 'top top',
                scrub: true,
                refreshPriority: -30,
                invalidateOnRefresh: true,
              },
            });
            tl.fromTo(
              prevContent,
              { y: '0vh', opacity: 1 },
              { y: f.prevY, opacity: f.prevOpacity, ease: 'none' },
              0
            );
            tl.fromTo(
              nextContent,
              { y: f.nextY, opacity: 0.45 },
              { y: 0, opacity: 1, ease: 'none' },
              0
            );
            boundaryTriggers.push(tl);
          }
        });
      };

      // DESKTOP MODE: Lenis + GSAP directional ScrollTrigger.snap + 1-panel clamp + keyboard
      mm.add(getQuery('desktop'), () => {
        document.documentElement.classList.add('desktop-snap-active');
        document.documentElement.classList.remove('touch-snap-active');

        const lenis = new Lenis({
          lerp: cfg.lenisLerp ?? 0.085,
          smoothWheel: true,
          wheelMultiplier: cfg.wheelMultiplier ?? 1.0,
          touchMultiplier: 1.0,
          respectReducedMotion: false,
        });
        activeLenis = lenis;
        setLenisInstance(lenis);
        if (isMenuPaused) {
          lenis.stop();
        }

        const onLenisScroll = () => {
          ScrollTrigger.update();
          const maxScroll = Math.max(1, snapModel.maxScroll);
          const curY = window.scrollY;
          const progress = clamp(curY / maxScroll, 0, 1);
          notifyProgress(progress, curY);

          const activeIdx = findActivePanelIndex(curY, snapModel.panelSpans);
          settledSnapIdx = findNearestSnapIndex(curY, snapModel.points);
          if (activeIdx !== engineState.activeIndex) {
            notifyState({
              activeIndex: activeIdx,
              settledIndex: activeIdx,
            });
          }
        };

        lenis.on('scroll', onLenisScroll);

        const tickerFn = (time) => {
          lenis.raf(time * 1000);
        };
        gsap.ticker.add(tickerFn);
        gsap.ticker.lagSmoothing(0);

        setupBoundaryTransitions();

        // Pure Lando-style continuous Lenis smooth glide (no wheel-hijack snap)



        // Unified keyboard navigation
        const onKeyDown = (e) => {
          if (e.metaKey || e.ctrlKey || e.altKey || isMenuPaused) return;
          const tag = document.activeElement?.tagName;
          if (
            tag === 'INPUT' ||
            tag === 'TEXTAREA' ||
            tag === 'SELECT' ||
            document.activeElement?.isContentEditable
          ) {
            return;
          }
          if (document.querySelector('[aria-modal="true"], dialog[open]')) {
            return;
          }

          if (e.key === 'ArrowDown' || e.key === 'PageDown') {
            e.preventDefault();
            const targetPt = getAdjacentNavigationTarget(1);
            if (targetPt) goTo(targetPt.y, { rawPx: true, updateHash: false });
          } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
            e.preventDefault();
            const targetPt = getAdjacentNavigationTarget(-1);
            if (targetPt) goTo(targetPt.y, { rawPx: true, updateHash: false });
          } else if (e.key === ' ') {
            e.preventDefault();
            const targetPt = getAdjacentNavigationTarget(e.shiftKey ? -1 : 1);
            if (targetPt) goTo(targetPt.y, { rawPx: true, updateHash: false });
          } else if (e.key === 'Home') {
            e.preventDefault();
            goTo(0);
          } else if (e.key === 'End') {
            e.preventDefault();
            const last = snapModel.panelSpans[snapModel.panelSpans.length - 1];
            if (last) goTo(last.id);
          }
        };

        window.addEventListener('keydown', onKeyDown);

        return () => {
          window.removeEventListener('keydown', onKeyDown);
          document.documentElement.classList.remove('desktop-snap-active');
          boundaryTriggers.forEach((tl) => tl.scrollTrigger?.kill());
          gsap.ticker.remove(tickerFn);
          lenis.off('scroll', onLenisScroll);
          lenis.destroy();
          activeLenis = null;
          setLenisInstance(null);
        };
      });

      // TOUCH / COARSE / MOBILE MODE: CSS proximity snap only, no JS snap hijack
      mm.add(getQuery('mobile'), () => {
        document.documentElement.classList.remove('desktop-snap-active');
        document.documentElement.classList.add('touch-snap-active');
        setupBoundaryTransitions();

        const onNativeScroll = () => {
          const maxScroll = Math.max(1, ScrollTrigger.maxScroll(window) || document.documentElement.scrollHeight - window.innerHeight);
          const y = window.scrollY;
          notifyProgress(clamp(y / maxScroll, 0, 1), y);
          const activeIdx = findActivePanelIndex(y, snapModel.panelSpans);
          notifyState({
            activeIndex: activeIdx,
            settledIndex: activeIdx,
          });
        };
        window.addEventListener('scroll', onNativeScroll, { passive: true });

        return () => {
          window.removeEventListener('scroll', onNativeScroll);
          document.documentElement.classList.remove('touch-snap-active');
          boundaryTriggers.forEach((tl) => tl.scrollTrigger?.kill());
        };
      });

      // REDUCED MOTION MODE: no Lenis, no snap, no boundary motion
      mm.add(getQuery('reduced'), () => {
        document.documentElement.classList.remove('desktop-snap-active', 'touch-snap-active');
        const onNativeScroll = () => {
          const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
          const y = window.scrollY;
          notifyProgress(clamp(y / maxScroll, 0, 1), y);
          const activeIdx = findActivePanelIndex(y, snapModel.panelSpans);
          notifyState({
            activeIndex: activeIdx,
            settledIndex: activeIdx,
          });
        };
        window.addEventListener('scroll', onNativeScroll, { passive: true });
        return () => {
          window.removeEventListener('scroll', onNativeScroll);
        };
      });

      // Initial measurement after child hooks mount
      if (typeof window !== 'undefined') {
        window.__snapEngine = {
          getState: getEngineState,
          getModel: () => ({
            points: snapModel.points,
            freeRanges: snapModel.freeRanges,
            panelSpans: snapModel.panelSpans.map((p) => ({
              id: p.id,
              index: p.index,
              label: p.label,
              height: p.height,
              start: p.start,
              end: p.end,
              tall: p.tall,
              pinned: p.pinned,
            })),
          }),
          goTo,
        };
      }

      ScrollTrigger.sort();
      ScrollTrigger.refresh();

      if (document.fonts?.ready) {
        document.fonts.ready.then(() => {
          refreshScrollTriggers();
        });
      }

      const onLoad = () => {
        refreshScrollTriggers();
      };
      window.addEventListener('load', onLoad, { once: true });

      return () => {
        window.removeEventListener('load', onLoad);
        ScrollTrigger.removeEventListener('refreshInit', onRefreshInit);
        ScrollTrigger.removeEventListener('refresh', onRefresh);
        panelTriggers.forEach((t) => t.kill());
        mm.revert();
      };
    },
    { scope: rootRef, dependencies: [] }
  );

  // Always land cleanly on the top Hero / Header page (y = 0) after intro finishes
  // unless an in-app subpage navigation explicitly passed state.scrollTo
  useEffect(() => {
    if (!preloaderDone || hashHandledRef.current) return undefined;
    hashHandledRef.current = true;
    const hasSubpageTarget = Boolean(window.history?.state?.usr?.scrollTo);
    if (hasSubpageTarget) return undefined;

    if (activeLenis) {
      activeLenis.scrollTo(0, { immediate: true, force: true });
    }
    window.scrollTo(0, 0);
    settledSnapIdx = 0;
    applyThemeTokens('light', true);
    ScrollTrigger.update();
    return undefined;
  }, [preloaderDone]);
}
