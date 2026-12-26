import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { Draggable } from 'gsap/Draggable';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';

gsap.registerPlugin(
  useGSAP,
  ScrollTrigger,
  ScrollToPlugin,
  SplitText,
  Flip,
  Draggable,
  MorphSVGPlugin
);

if (typeof window !== 'undefined') {
  ScrollTrigger.clearScrollMemory('manual');
}

let activeLenis = null;
let engineGoToFn = null;

export function registerEngineGoTo(fn) {
  engineGoToFn = fn;
  return () => {
    if (engineGoToFn === fn) engineGoToFn = null;
  };
}

export function setLenisInstance(instance) {
  activeLenis = instance;
}

export function getLenisInstance() {
  return activeLenis;
}

export const THEME_TOKENS = {
  light: {
    '--bg': '#F2F3EB',
    '--fg': '#0E0F0C',
    '--accent': '#C8FF2E',
    '--accent-ink': '#263B2B',
    '--muted': 'rgba(14, 15, 12, 0.58)',
    '--surface': '#FFFFFF',
    '--border-subtle': 'rgba(14, 15, 12, 0.14)',
  },
  dark: {
    '--bg': '#101110',
    '--fg': '#F6F6F0',
    '--accent': '#C8FF2E',
    '--accent-ink': '#C8FF2E',
    '--muted': 'rgba(246, 246, 240, 0.6)',
    '--surface': '#161813',
    '--border-subtle': 'rgba(246, 246, 240, 0.16)',
  },
  grey: {
    '--bg': '#E6E8E1',
    '--fg': '#0E0F0C',
    '--accent': '#C8FF2E',
    '--accent-ink': '#263B2B',
    '--muted': 'rgba(14, 15, 12, 0.58)',
    '--surface': '#F2F3EB',
    '--border-subtle': 'rgba(14, 15, 12, 0.16)',
  },
};

export const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
export const easeInOutExpo = (t) =>
  t === 0 ? 0 : t === 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2;

export const MOTION = {
  theme: {
    tweenDuration: 0.6,
    ease: 'power2.inOut',
  },
  duration: {
    fast: 0.45,
    reducedFade: 0.4,
    base: 0.95,
    slow: 1.2,
    wipe: 0.9,
    menuClose: 0.6,
    route: 0.6,
    roll: 0.4,
    counter: 1.2,
    ripple: 0.55,
  },
  ease: {
    out: 'power3.out',
    expo: 'power4.out',
    wipe: 'expo.inOut',
    inOut: 'power2.inOut',
    gentle: 'power2.out',
    magnetic: 'elastic.out(1, 0.45)',
    pop: 'back.out(1.6)',
    scrub: 'none',
  },
  badge: {
    pulseScale: 1.6,
    pulseDuration: 1.8,
  },
  skills: {
    cardY: 60,
    cardDuration: 0.9,
    cardStagger: 0.1,
    chipStagger: 0.03,
    hoverY: -6,
    hoverScale: 1.05,
    siblingDim: 0.6,
    cardDimScale: 0.97,
  },
  experience: {
    entrySlideX: 60,
    entrySlideY: 28,
    bulletStagger: 0.08,
    chipStagger: 0.035,
    inactiveOpacity: 0.5,
  },
  education: {
    cgpaDuration: 1.4,
    cgpaSnap: 0.01,
    dateStagger: 0.05,
  },
  projects: {
    counterRollDuration: 0.42,
    skewMax: 4,
  },
  stagger: {
    chars: 0.035,
    words: 0.045,
    lines: 0.08,
    items: 0.08,
    chips: 0.04,
  },
  distances: {
    revealY: 30,
    headingYPercent: 110,
    parallaxPercent: 14,
    heroMouseRange: 20,
    magneticRadius: 80,
    magneticStrength: 0.32,
    tiltMax: 6,
    tiltPerspective: 1000,
    skewMax: 4,
    headerHideThreshold: 40,
    backToTopThreshold: 600,
    lenisLerp: 0.09,
    lenisDuration: 1.15,
  },
  preloader: {
    fadeDuration: 0.65,
    fadeEase: 'power2.inOut',
    reducedFadeDuration: 0.35,
    autoplayWaitMs: 3200,
    maxPlaybackMs: 9500,
  },
  hero: {
    wordmarkDuration: 1.2,
    charStagger: 0.035,
    signatureDuration: 1.6,
    pinScaleEnd: 1.8,
    pinEnd: '+=150%',
    mouseRangeWordmark: 12,
    mouseRangeFigure: 8,
    mouseRangeBlobs: 18,
  },
  heroSwap: {
    wrapDuration: 0.42,
    smokeDuration: 0.48,
    styleBlendDuration: 0.14,
    easeWrap: 'power3.out',
    easeSmoke: 'power2.out',
    idleGiggleDeg: 1.2,
    idleGiggleY: 1.8,
    idleGiggleDuration: 3.1,
    eyeGlowDuration: 2.0,
    eyeGlowBoost: 0.085,
    eyeLeft: [0.4478, 0.3698],
    eyeRight: [0.5583, 0.3721],
    smokeColor: [0.52, 0.53, 0.50],
    smokeAlpha: 0.65,
    smokeEdgeWidth: 0.28,
    smokeDisplaceAmp: 0.055,
    ribbonsDesktop: 7,
    ribbonsMobile: 4,
    smokePuffsDesktop: 14,
    smokePuffsMobile: 7,
    particlesDesktop: 24,
    particlesMobile: 10,
    ribbonWidthMin: 44,
    ribbonWidthMax: 96,
    ribbonLenMin: 310,
    ribbonLenMax: 500,
    ribbonDurMin: 0.34,
    ribbonDurMax: 0.48,
    ribbonStagger: 0.014,
    dprMaxDesktop: 1.4,
    dprMaxMobile: 1.5,
    visibilityThreshold: 0.3,
  },
  heroOut: {
    duration: 0.6,
    cardClipStart: 'inset(0% 0% 0% 0% round 0px)',
    cardClipDesktop: 'inset(12vh 29vw 14vh 29vw round 16px)',
    cardClipMobile: 'inset(10vh 10vw 14vh 10vw round 16px)',
    innerScaleEnd: 0.88,
    figureDriftYPercent: -8,
    figureScaleEnd: 1.06,
    wordSplitXPercent: 40,
    topoParallaxYPercent: 22,
    scrollCueFadeProgress: 0.05,
    wordmarkScaleEnd: 1.08,
    bgColors: {
      start: '#F2F3EB',
      end: '#101110',
    },
  },
  heroExit: {
    endDesktop: '+=260%',
    endMobile: '+=155%',
    scrub: 0.1,
    pointerDisableProgress: 0.03,
    headerDarkStart: 0.14,
    signatureMorph: true,
    scriptFontFamily: 'Mrs Saint Delafield',
    snapStops: [0, 0.40, 0.92],
    snapDurationMin: 0.5,
    snapDurationMax: 0.8,
    snapDelay: 0.05,
    snapEase: 'power2.inOut',
    phaseA: {
      cardClipStart: 'inset(0vh 0vw 0vh 0vw round 0px)',
      cardClipDesktop: 'inset(20vh 23vw 20vh 23vw round 14px)',
      cardClipMobile: 'inset(18vh 14vw 18vh 14vw round 14px)',
      cardClipEase: 'power2.inOut',
      cardClipEnd: 0.40,
      innerScaleDesktop: 0.72,
      innerYDesktop: '2vh',
      innerScaleMobile: 0.88,
      innerYMobile: '9vh',
      bgStart: 0.05,
      bgEnd: 0.28,
      bgDarkColor: '#101110',
      cardDimMax: 0.38,
      wordShiftVw: 8,
      wordFadeEnd: 0.25,
      chromeFadeEnd: 0.20,
    },
    phaseB: {
      start: 0.15,
      fadeInEnd: 0.24,
      end: 0.74,
      row1FromXPercent: -40,
      row1ToXPercent: 0,
      row2FromXPercent: 0,
      row2ToXPercent: -40,
      idleDriftSpeed: 12,
      velocityBoostFactor: 0.28,
    },
    phaseC: {
      cardShrinkStart: 0.62,
      cardShrinkEnd: 0.74,
      cardClipEndDesktop: 'inset(24vh 28vw 24vh 28vw round 14px)',
      cardClipEndMobile: 'inset(22vh 16vw 22vh 16vw round 14px)',
      cardEndScale: 0.90,
      cardEndY: '-3vh',
      cardFadeStart: 0.62,
      cardFadeEnd: 0.73,
      bandsDimStart: 0.60,
      bandsDimEnd: 0.72,
      bandsDimOpacity: 0.25,
      bandsExitStart: 0.70,
      bandsExitEnd: 0.78,
      scriptWipeStart: 0.42,
      scriptWipeEnd: 0.60,
      scriptRotate: -6,
      wordRevealStart: 0.74,
      wordRevealEnd: 0.85,
      wordFromY: 28,
      morphStart: 0.66,
      morphEnd: 0.84,
      morphBlurPx: 4,
      sigFinalScale: 0.48,
      holdEnd: 0.94,
      handoffStart: 0.94,
      handoffEnd: 1.00,
      handoffY: '-4vh',
      handoffOpacity: 0.85,
    },
    reducedCrossfadeDuration: 0.4,
  },
  statement: {
    pinViewportMult: 1.25,
    wordOpacityFrom: 0.76,
    marqueeSpeed: 28,
    exitYPercent: -10,
  },
  scatter: {
    centerScale: 1.04,
    dimOpacity: 0.7,
    speeds: [0.6, 1.35, 0.85, 1.4, 0.75],
  },
  message: {
    statementOpacityFrom: 0.18,
    cardScrubY: 120,
    cardScrubRotate: 4,
    cardScrubStagger: 0.1,
    numberParallaxYPercent: 18,
    rowTwoXPercentEnd: -20,
    rowTwoAltY: 12,
  },
  selectedWork: {
    titleSlideXPercent: 45,
    flankSlideVw: 30,
    flankRotateDeg: 4,
    scribbleDuration: 1.0,
    stackScaleEnd: 0.94,
    stackYEndVh: -6,
    stackOpacityEnd: 0.68,
  },
  hallOfFame: {
    pinViewportMult: 1.5,
    colShiftPercent: 18,
    entryY: 80,
    hoverY: -8,
    hoverDimOpacity: 0.55,
    activeScale: 1.04,
    inactiveOpacity: 0.7,
    headingParallaxXPercent: 12,
  },
  celebrate: {
    tileStagger: 0.07,
    tileInnerScaleFrom: 1.1,
    tileParallaxYPercent: 10,
    fanSpreadMaxRot: 26,
    fanSpreadStepVw: 7.2,
    fanHoverY: -24,
  },
  footer: {
    parallaxYPercent: 8,
    frameBorderWidth: 6,
  },
  snapEngine: {
    lenisLerp: 0.085,
    lenisDuration: 1.15,
    wheelMultiplier: 1.0,
    snapDurationMin: 0.35,
    snapDurationMax: 0.42,
    snapDelay: 0.08,
    snapEase: 'power3.inOut',
    directionThreshold: 0.12,
    goToDuration: 1.1,
    tallEdgeTolerance: 12,
    rapidFlickClampPanels: 1,
  },
  transitions: {
    sheet: {
      prevScale: 0.94,
      prevBrightness: 0.7,
      prevY: '-6vh',
      radiusFromPx: 36,
    },
    curtain: {
      rxFrom: 112,
      ryFrom: 92,
      rxTo: 160,
      ryTo: 260,
      shadowHeightPx: 12,
      shadowOpacity: 0.25,
    },
    fade: {
      prevY: '-4vh',
      prevOpacity: 0.4,
      nextY: 24,
    },
  },
  panelReveal: {
    start: 'top 70%',
    leaveRatio: 0.4,
    leaveY: '-6vh',
    leaveOpacity: 0.5,
    eyebrowY: 12,
    eyebrowDuration: 0.65,
    headingDuration: 0.9,
    headingStagger: 0.08,
    paragraphY: 24,
    paragraphDuration: 0.7,
    paragraphStagger: 0.06,
    cardDuration: 0.9,
    cardStagger: 0.08,
    cardScaleFrom: 1.2,
    chipScaleFrom: 0.85,
    chipDuration: 0.6,
    chipStagger: 0.03,
    chipEase: 'back.out(1.4)',
    reducedDuration: 0.3,
  },
  snap: {
    durationMin: 0.35,
    durationMax: 0.8,
    delay: 0.08,
    ease: 'power3.inOut',
    scrollToDuration: 1.1,
    scrollToEase: 'expo.inOut',
    mobileProximity: 0.22,
  },
  signature: {
    duration: 1.6,
    ease: 'power2.inOut',
    rotateStart: -12,
    rotateEnd: -8,
    yStart: 10,
  },
  routeTransition: {
    duration: 0.6,
  },
  toggles: {
    smoothScroll: true,
    cursorFollower: false,
    magnetic: true,
    tilt: true,
    heroLock: true,
    grain: true,
    blobs: false,
    ripples: true,
    routeCurtain: true,
  },
  queries: {
    desktop: '(min-width: 1024px) and (min-height: 501px)',
    mobile: '(max-width: 1023px), (max-height: 500px)',
    reduced: '(max-width: 0px)',
    // Shared aliases for helpers
    full: '(min-width: 1024px) and (min-height: 501px)',
    lite: '(max-width: 1023px), (max-height: 500px)',
    finePointer: '(hover: hover) and (pointer: fine)',
    reducedMotion: '(max-width: 0px)',
    allowMotion: '(min-width: 0px)',
  },
};

export function isReducedExplicit() {
  if (typeof window === 'undefined') return false;
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('reduced') === '1' || params.get('fx') === '0';
  } catch {
    return false;
  }
}

if (typeof document !== 'undefined') {
  document.documentElement.dataset.reducedMotion = isReducedExplicit() ? 'true' : 'false';
}

export function isFxForced() {
  return !isReducedExplicit();
}

export function shouldReduceMotion() {
  return isReducedExplicit();
}

export function getQuery(key) {
  const reduced = isReducedExplicit();
  if (key === 'desktop' || key === 'full') {
    return reduced ? '(max-width: 0px)' : MOTION.queries.desktop;
  }
  if (key === 'mobile' || key === 'lite') {
    return reduced ? '(max-width: 0px)' : MOTION.queries.mobile;
  }
  if (key === 'allowMotion') {
    return reduced ? '(max-width: 0px)' : '(min-width: 0px)';
  }
  if (key === 'reduced' || key === 'reducedMotion') {
    return reduced ? '(min-width: 0px)' : '(max-width: 0px)';
  }
  return reduced ? '(max-width: 0px)' : MOTION.queries[key] || '(min-width: 0px)';
}

let refreshTimerId = 0;

export function refreshScrollTriggers() {
  if (typeof window === 'undefined') return;
  if (refreshTimerId) clearTimeout(refreshTimerId);
  refreshTimerId = window.setTimeout(() => {
    refreshTimerId = 0;
    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });
  }, 220);
}

export function scrollToTarget(target, offset = 0, options = {}) {
  if (engineGoToFn && (typeof target === 'string' || typeof target === 'number')) {
    const handled = engineGoToFn(target, { ...options, offset });
    if (handled) return;
  }

  const reduced = shouldReduceMotion();
  const duration = options.duration ?? MOTION.snapEngine.goToDuration;
  const ease = options.ease ?? MOTION.snap.scrollToEase;

  if (typeof target === 'number') {
    if (reduced) {
      window.scrollTo(0, target);
      return;
    }
    if (activeLenis) {
      activeLenis.scrollTo(target, {
        duration,
        easing: easeInOutExpo,
        onComplete: options.onComplete,
      });
      return;
    }
    gsap.to(window, {
      scrollTo: { y: target, autoKill: true },
      duration,
      ease,
      onComplete: options.onComplete,
    });
    return;
  }

  const el =
    typeof target === 'string'
      ? document.getElementById(target.replace(/^#/, '')) || document.querySelector(target)
      : target;
  if (!el) return;

  if (reduced) {
    el.scrollIntoView({ behavior: 'auto', block: 'start' });
    return;
  }

  if (activeLenis) {
    activeLenis.scrollTo(el, {
      offset: -offset,
      duration,
      easing: easeInOutExpo,
      onComplete: options.onComplete,
    });
    return;
  }

  gsap.to(window, {
    scrollTo: { y: el, offsetY: offset, autoKill: true },
    duration,
    ease,
    onComplete: options.onComplete,
  });
}

export {
  gsap,
  useGSAP,
  ScrollTrigger,
  ScrollToPlugin,
  SplitText,
  Flip,
  Draggable,
  MorphSVGPlugin,
};
