import { useEffect, useRef } from 'react';
import Lenis from 'lenis';
import {
  gsap,
  useGSAP,
  ScrollTrigger,
  MOTION,
  getQuery,
  setLenisInstance,
} from '../../config/motion';

const RIPPLE_SELECTOR =
  '.btn-solid, .btn-outline, .fb-cta, .sc-cta, .footer-say-hello, .footer-copy-btn, .header-menu-btn, .header-resume-btn, .hero-badge, .hero-lock-btn';

/**
 * Integrates Lenis smooth scroll on fine-pointer desktop synced with GSAP ScrollTrigger via gsap.ticker,
 * plus delegated directional hover-wipe coordinates and button click ripples.
 */
export default function SmoothScroll({ children }) {
  const shellRef = useRef(null);

  useGSAP(
    () => {
      if (!MOTION.toggles.smoothScroll) return;
      const mm = gsap.matchMedia();

      mm.add(getQuery('desktop'), () => {
        const lenis = new Lenis({
          lerp: MOTION.distances.lenisLerp,
          duration: MOTION.distances.lenisDuration,
          easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
          smoothWheel: true,
        });

        setLenisInstance(lenis);
        lenis.on('scroll', ScrollTrigger.update);

        const updateRaf = (time) => {
          lenis.raf(time * 1000);
        };

        gsap.ticker.add(updateRaf);
        gsap.ticker.lagSmoothing(0);
        ScrollTrigger.refresh();

        return () => {
          gsap.ticker.remove(updateRaf);
          lenis.off('scroll', ScrollTrigger.update);
          lenis.destroy();
          setLenisInstance(null);
        };
      });
    },
    { scope: shellRef }
  );

  // Delegated cursor entry fill-wipe origin + click ripple on buttons
  useEffect(() => {
    const reduced = window.matchMedia(MOTION.queries.reduced);

    const handlePointerMoveOrEnter = (e) => {
      const btn = e.target.closest?.(RIPPLE_SELECTOR);
      if (!btn || reduced.matches) return;
      const rect = btn.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      btn.style.setProperty('--wipe-x', `${x.toFixed(1)}%`);
      btn.style.setProperty('--wipe-y', `${y.toFixed(1)}%`);
    };

    const handlePointerDown = (e) => {
      if (!MOTION.toggles.ripples || reduced.matches) return;
      const btn = e.target.closest?.(RIPPLE_SELECTOR);
      if (!btn || btn.disabled) return;

      const rect = btn.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height) * 1.4;
      const ripple = document.createElement('span');
      ripple.className = 'btn-ripple-circle';
      ripple.style.width = `${size}px`;
      ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      btn.appendChild(ripple);

      gsap.fromTo(
        ripple,
        { scale: 0, opacity: 0.45 },
        {
          scale: 1,
          opacity: 0,
          duration: MOTION.duration.ripple,
          ease: MOTION.ease.out,
          onComplete: () => ripple.remove(),
        }
      );
    };

    document.addEventListener('pointerover', handlePointerMoveOrEnter, { passive: true });
    document.addEventListener('pointerdown', handlePointerDown, { passive: true });
    return () => {
      document.removeEventListener('pointerover', handlePointerMoveOrEnter);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, []);

  return (
    <div id="app-shell-content" ref={shellRef} className="app-shell-content">
      {children}
    </div>
  );
}
