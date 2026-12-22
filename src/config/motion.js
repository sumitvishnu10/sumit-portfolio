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

export const MOTION = {
  duration: {
    fast: 0.45,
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
    introDuration: 0.6,
    introHoldFace: 0.4,
    wrapDuration: 0.7,
    smokeDuration: 1.0,
    holdFace: 2.0,
    holdMask: 1.2,
    easeWrap: 'power1.inOut',
    easeSmoke: 'power1.inOut',
    eyeGlowDuration: 1.6,
    eyeGlowBoost: 0.08,
    eyeLeft: [0.4478, 0.3698],
    eyeRight: [0.5583, 0.3721],
    stripCount: 9,
    stripAngleA: -24,
    stripAngleB: 18,
    chestPivot: [0.5, 0.62],
    stripEdgeNoiseAmp: 0.03,
    stripTipWidth: 0.03,
    torsoFillRange: [0.3, 0.75],
    headFillRange: [0.55, 1.0],
    clothFlutterAmp: 0.015,
    smokeColor: [0.62, 0.62, 0.6],
    smokeAlpha: 0.55,
    smokeEdgeWidth: 0.12,
    smokeDisplaceAmp: 0.05,
    ribbonsDesktop: 7,
    ribbonsMobile: 4,
    ribbonWidthMin: 40,
    ribbonWidthMax: 90,
    ribbonLenMin: 300,
    ribbonLenMax: 500,
    ribbonDurMin: 0.7,
    ribbonDurMax: 0.9,
    ribbonStagger: 0.05,
    ribbonBlurPx: 2,
    dprMaxDesktop: 2,
    dprMaxMobile: 1.5,
    visibilityThreshold: 0.3,
    reducedFadeDuration: 0.8,
    reducedInterval: 6,
  },
  heroOut: {
    duration: 1.8,
    cardClipStart: 'inset(0% 0% 0% 0% round 0px)',
    cardClipDesktop: 'inset(14vh 31vw 14vh 31vw round 14px)',
    cardClipMobile: 'inset(10vh 12vw 10vh 12vw round 14px)',
    innerScaleEnd: 0.85,
    wordmarkScaleEnd: 1.1,
    bgColors: {
      start: '#F2F3EB',
      mid: '#8D8F88',
      end: '#1E212B',
    },
    shrinkStart: 0,
    shrinkDuration: 0.6,
    bgMorphStart: 0.1,
    bgMorphDuration: 0.8,
    bandStart: 0.3,
    bandDuration: 0.9,
    signatureStart: 0.4,
    signatureDuration: 0.9,
    exitStart: 1.1,
    exitDuration: 0.7,
    reducedDuration: 0.4,
    observerTolerance: 10,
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

export function refreshScrollTriggers() {
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });
}

export function scrollToTarget(target, offset = 0) {
  const reduced = window.matchMedia(MOTION.queries.reduced).matches;

  if (typeof target === 'number') {
    if (reduced) {
      window.scrollTo(0, target);
      return;
    }
    if (activeLenis) {
      activeLenis.scrollTo(target, { duration: MOTION.duration.base });
      return;
    }
    gsap.to(window, {
      scrollTo: { y: target, autoKill: true },
      duration: MOTION.duration.base,
      ease: MOTION.ease.out,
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
    activeLenis.scrollTo(el, { offset: -offset, duration: MOTION.duration.base });
    return;
  }

  gsap.to(window, {
    scrollTo: { y: el, offsetY: offset, autoKill: true },
    duration: MOTION.duration.base,
    ease: MOTION.ease.out,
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
