import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

export const MOTION = {
  duration: {
    fast: 0.35,
    base: 0.65,
    slow: 1.0,
    heroIntro: 0.75,
  },
  ease: {
    out: 'power3.out',
    inOut: 'power2.inOut',
    gentle: 'power2.out',
    pop: 'back.out(1.4)',
    sine: 'sine.inOut',
  },
  stagger: {
    chars: 0.02,
    words: 0.045,
    lines: 0.08,
    items: 0.1,
    cards: 0.14,
  },
  scroll: {
    start: 'top 82%',
    earlyStart: 'top 90%',
    lateStart: 'top 70%',
  },
  queries: {
    desktop: '(min-width: 1024px)',
    tabletUp: '(min-width: 768px)',
    mobile: '(max-width: 767px)',
    belowDesktop: '(max-width: 1023px)',
    finePointer: '(hover: hover) and (pointer: fine)',
    reducedMotion: '(prefers-reduced-motion: reduce)',
    allowMotion: '(prefers-reduced-motion: no-preference)',
  },
};

export function refreshScrollTriggers() {
  requestAnimationFrame(() => {
    ScrollTrigger.refresh();
  });
}

export { gsap, useGSAP, ScrollTrigger, SplitText };
