import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { Observer } from 'gsap/Observer';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollToPlugin, Observer, SplitText);

export const MOTION = {
  duration: {
    fast: 0.35,
    base: 0.65,
    slow: 0.95,
    snap: 0.72,
    intro: 0.8,
  },
  ease: {
    out: 'power3.out',
    inOut: 'power3.inOut',
    snap: 'power2.inOut',
    gentle: 'power2.out',
    pop: 'back.out(1.4)',
    sine: 'sine.inOut',
  },
  stagger: {
    chars: 0.022,
    words: 0.045,
    lines: 0.09,
    items: 0.09,
  },
  queries: {
    desktopSnap: '(min-width: 768px) and (pointer: fine)',
    touchOrMobile: '(max-width: 767px), (pointer: coarse)',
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

export { gsap, useGSAP, ScrollTrigger, ScrollToPlugin, Observer, SplitText };
