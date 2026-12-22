// Shared coordinator between Hero snap-out controller, Navbar, ScrollHUD, HeroSwap, and MessageFromSumit.

let goToHandler = null;
let heroActive = true;
let heroDarkHeader = false;
let heroSwapPaused = false;

const activeListeners = new Set();
const headerDarkListeners = new Set();
const swapPauseListeners = new Set();
const nextRevealListeners = new Set();

export function registerHeroSnapGoTo(fn) {
  goToHandler = fn;
  return () => {
    if (goToHandler === fn) goToHandler = null;
  };
}

export function goToPanel(target, offset = 0) {
  if (goToHandler) {
    goToHandler(target, offset);
    return true;
  }
  return false;
}

export function isHeroPanelActive() {
  return heroActive;
}

export function setHeroPanelActive(val) {
  if (heroActive === val) return;
  heroActive = val;
  activeListeners.forEach((cb) => cb(val));
}

export function subscribeHeroActive(cb) {
  activeListeners.add(cb);
  cb(heroActive);
  return () => activeListeners.delete(cb);
}

export function setHeaderHeroDark(val) {
  if (heroDarkHeader === val) return;
  heroDarkHeader = val;
  headerDarkListeners.forEach((cb) => cb(val));
}

export function subscribeHeaderHeroDark(cb) {
  headerDarkListeners.add(cb);
  cb(heroDarkHeader);
  return () => headerDarkListeners.delete(cb);
}

export function setHeroSwapPaused(val) {
  if (heroSwapPaused === val) return;
  heroSwapPaused = val;
  swapPauseListeners.forEach((cb) => cb(val));
}

export function subscribeHeroSwapPaused(cb) {
  swapPauseListeners.add(cb);
  cb(heroSwapPaused);
  return () => swapPauseListeners.delete(cb);
}

export function onHeroNextPanelReveal(cb) {
  nextRevealListeners.add(cb);
  return () => nextRevealListeners.delete(cb);
}

export function emitHeroNextPanelReveal() {
  nextRevealListeners.forEach((cb) => cb());
}
