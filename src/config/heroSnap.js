import { MOTION } from './motion';
import {
  goTo,
  setMenuOverlayOpen,
  subscribeEngineState,
  getEngineState,
} from '../lib/scroll/engine';

export const SNAP_LABELS = {
  0: 'Hero',
  0.4: 'Featured Frame',
  0.92: 'Signature',
};

const listeners = new Set();
const headerDarkListeners = new Set();
const heroActiveListeners = new Set();
const heroSwapPausedListeners = new Set();
const activePanelListeners = new Set();
const heroRevealListeners = new Set();

const heroSnapState = {
  progress: 0,
  isDarkHeader: false,
  heroPanelActive: true,
  heroSwapPaused: false,
  pointerDisabled: false,
  activeStop: 0,
  menuPaused: false,
  activePanelId: 'home',
};

// Keep activePanelId synchronized with the master scroll engine
subscribeEngineState((state) => {
  const activePanel = state.panels?.[state.activeIndex];
  const nextId = activePanel?.id;
  if (nextId && nextId !== heroSnapState.activePanelId) {
    heroSnapState.activePanelId = nextId;
    activePanelListeners.forEach((fn) => fn(nextId));
  }
});

function notify() {
  const snapshot = { ...heroSnapState };
  listeners.forEach((fn) => fn(snapshot));
}

export function getHeroSnapState() {
  return { ...heroSnapState };
}

export function subscribeHeroSnap(fn) {
  if (typeof fn !== 'function') return () => {};
  listeners.add(fn);
  fn(getHeroSnapState());
  return () => listeners.delete(fn);
}

export function setHeaderHeroDark(isDark) {
  const next = Boolean(isDark);
  if (heroSnapState.isDarkHeader === next) return;
  heroSnapState.isDarkHeader = next;
  headerDarkListeners.forEach((fn) => fn(next));
  notify();
}

export function isHeaderHeroDark() {
  return heroSnapState.isDarkHeader;
}

export function subscribeHeaderHeroDark(fn) {
  if (typeof fn !== 'function') return () => {};
  headerDarkListeners.add(fn);
  fn(heroSnapState.isDarkHeader);
  return () => headerDarkListeners.delete(fn);
}

export function setHeroPanelActive(isActive) {
  const next = Boolean(isActive);
  if (heroSnapState.heroPanelActive === next) return;
  heroSnapState.heroPanelActive = next;
  heroActiveListeners.forEach((fn) => fn(next));
  notify();
}

export function isHeroPanelActive() {
  return heroSnapState.heroPanelActive;
}

export function subscribeHeroActive(fn) {
  if (typeof fn !== 'function') return () => {};
  heroActiveListeners.add(fn);
  fn(heroSnapState.heroPanelActive);
  return () => heroActiveListeners.delete(fn);
}

export function setHeroSwapPaused(paused) {
  const next = Boolean(paused);
  if (heroSnapState.heroSwapPaused === next) return;
  heroSnapState.heroSwapPaused = next;
  heroSwapPausedListeners.forEach((fn) => fn(next));
  notify();
}

export function subscribeHeroSwapPaused(fn) {
  if (typeof fn !== 'function') return () => {};
  heroSwapPausedListeners.add(fn);
  fn(heroSnapState.heroSwapPaused);
  return () => heroSwapPausedListeners.delete(fn);
}

export function setActivePanelId(id) {
  if (!id || heroSnapState.activePanelId === id) return;
  heroSnapState.activePanelId = id;
  activePanelListeners.forEach((fn) => fn(id));
}

export function subscribeActivePanelId(fn) {
  if (typeof fn !== 'function') return () => {};
  activePanelListeners.add(fn);
  fn(heroSnapState.activePanelId);
  return () => activePanelListeners.delete(fn);
}

export function emitHeroNextPanelReveal() {
  heroRevealListeners.forEach((fn) => fn());
}

export function updateHeroSnapProgress(progress) {
  const clamped = Math.max(0, Math.min(1, progress));
  const darkStart = MOTION.heroExit?.headerDarkStart ?? 0.14;
  const pointerCut = MOTION.heroExit?.pointerDisableProgress ?? 0.03;
  const stops = MOTION.heroExit?.snapStops ?? [0, 0.4, 0.92];

  let nearest = stops[0];
  let bestDist = Infinity;
  stops.forEach((s) => {
    const d = Math.abs(clamped - s);
    if (d < bestDist) {
      bestDist = d;
      nearest = s;
    }
  });

  heroSnapState.progress = clamped;
  heroSnapState.pointerDisabled = clamped > pointerCut;
  heroSnapState.activeStop = nearest;
  setHeaderHeroDark(clamped >= darkStart);
  setHeroSwapPaused(clamped > pointerCut);
  notify();
}

export function setMenuSnapPaused(paused) {
  heroSnapState.menuPaused = Boolean(paused);
  setMenuOverlayOpen(heroSnapState.menuPaused);
  notify();
}

export function isMenuSnapPaused() {
  return heroSnapState.menuPaused;
}

export function registerHeroSnapGoTo() {
  // Navigation is registered centrally by src/lib/scroll/engine.js
  return () => {};
}

export function goToHeroStop(stopFraction) {
  return goTo('home', {
    snapFraction: stopFraction,
    duration: MOTION.snapEngine?.goToDuration ?? 1.1,
  });
}

export function goToPanel(targetIdOrEl, offset = 0) {
  return goTo(targetIdOrEl, {
    offset,
    duration: MOTION.snapEngine?.goToDuration ?? 1.1,
  });
}

export { subscribeEngineState, getEngineState };
