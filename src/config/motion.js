import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Observer } from 'gsap/Observer';
import { Draggable } from 'gsap/Draggable';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { MorphSVGPlugin } from 'gsap/MorphSVGPlugin';

gsap.registerPlugin(
  useGSAP,
  ScrollTrigger,
  Observer,
  Draggable,
  ScrollToPlugin,
  SplitText,
  Flip,
  MorphSVGPlugin
);

let activeLenis = null;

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
    '--muted': 'rgba(14, 15, 12, 0.58)',
    '--surface': '#FFFFFF',
    '--border-subtle': 'rgba(14, 15, 12, 0.14)',
  },
  dark: {
    '--bg': '#0E0F0C',
    '--fg': '#F6F6F0',
    '--accent': '#C8FF2E',
    '--muted': 'rgba(246, 246, 240, 0.6)',
    '--surface': '#161813',
    '--border-subtle': 'rgba(246, 246, 240, 0.16)',
  },
  grey: {
    '--bg': '#E6E8E1',
    '--fg': '#0E0F0C',
    '--accent': '#C8FF2E',
    '--muted': 'rgba(14, 15, 12, 0.58)',
    '--surface': '#F2F3EB',
    '--border-subtle': 'rgba(14, 15, 12, 0.16)',
  },
};

export const easeOutExpo = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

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
    counterDuration: 1.6,
    wipeDuration: 0.9,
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
    wrapDuration: 0.58,
    smokeDuration: 0.68,
    styleBlendDuration: 0.18,
    easeWrap: 'power2.out',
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
    smokeEdgeWidth: 0.21,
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
    ribbonDurMin: 0.46,
    ribbonDurMax: 0.66,
    ribbonStagger: 0.022,
    dprMaxDesktop: 2.25,
    dprMaxMobile: 1.85,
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
      end: '#0E0F0C',
    },
  },
  statement: {
    pinViewportMult: 1.6,
    wordOpacityFrom: 0.18,
    marqueeSpeed: 28,
    exitYPercent: -20,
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
  nyxora: {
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
  snap: {
    durationMin: 0.25,
    durationMax: 0.7,
    delay: 0.05,
    ease: 'power2.inOut',
    scrollToDuration: 1.2,
    scrollToEase: 'power3.inOut',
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
    cursorFollower: true,
    magnetic: true,
    tilt: true,
    heroLock: true,
    grain: true,
    blobs: false,
    ripples: true,
    routeCurtain: true,
  },
  queries: {
    desktop:
      '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    mobile:
      '(max-width: 1023px) and (prefers-reduced-motion: no-preference), (hover: none) and (prefers-reduced-motion: no-preference)',
    reduced: '(prefers-reduced-motion: reduce)',
    // Shared aliases for helpers
    full: '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
    lite: '(max-width: 1023px) and (prefers-reduced-motion: no-preference), (hover: none) and (prefers-reduced-motion: no-preference)',
    finePointer: '(hover: hover) and (pointer: fine)',
    reducedMotion: '(prefers-reduced-motion: reduce)',
    allowMotion: '(prefers-reduced-motion: no-preference)',
  },
};

export function isFxForced() {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('fx') === '1';
  } catch {
    return false;
  }
}

export function shouldReduceMotion() {
  if (typeof window === 'undefined' || isFxForced()) return false;
  return window.matchMedia(MOTION.queries.reduced).matches;
}

export function getQuery(key) {
  const forced = isFxForced();
  if (key === 'desktop' || key === 'full') {
    return forced
      ? '(min-width: 1024px) and (hover: hover) and (pointer: fine)'
      : MOTION.queries.desktop;
  }
  if (key === 'mobile' || key === 'lite') {
    return forced ? '(max-width: 1023px), (hover: none)' : MOTION.queries.mobile;
  }
  if (key === 'allowMotion') {
    return forced ? '(min-width: 0px)' : MOTION.queries.allowMotion;
  }
  if (key === 'reduced' || key === 'reducedMotion') {
    return forced ? '(max-width: 0px)' : MOTION.queries.reduced;
  }
  return MOTION.queries[key] || MOTION.queries.allowMotion;
}

export function refreshScrollTriggers() {
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });
}

export function scrollToTarget(target, offset = 0, options = {}) {
  const reduced = shouldReduceMotion();
  const duration = options.duration ?? MOTION.snap.scrollToDuration;
  const ease = options.ease ?? MOTION.snap.scrollToEase;

  if (typeof target === 'number') {
    if (reduced) {
      window.scrollTo(0, target);
      return;
    }
    if (activeLenis) {
      activeLenis.scrollTo(target, {
        duration,
        easing: (t) => 1 - Math.pow(1 - t, 3),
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
      easing: (t) => 1 - Math.pow(1 - t, 3),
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
  Observer,
  Draggable,
  ScrollToPlugin,
  SplitText,
  Flip,
  MorphSVGPlugin,
};
