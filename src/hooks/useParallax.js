import { gsap, useGSAP, MOTION } from '../config/motion';

/**
 * ScrollTrigger yPercent parallax for typography, slots, and ambient layers.
 */
export function useParallax(
  scopeRef,
  selector = '[data-parallax]',
  { scrub = true, start = 'top bottom', end = 'bottom top', dependencies = [] } = {}
) {
  useGSAP(
    () => {
      if (!scopeRef?.current) return;
      const targets = Array.from(scopeRef.current.querySelectorAll(selector));
      if (!targets.length) return;

      const mm = gsap.matchMedia();

      const applyParallax = (multiplier) => {
        targets.forEach((el) => {
          const amount = Number(el.dataset.parallax ?? MOTION.distances.parallaxPercent) * multiplier;
          gsap.fromTo(
            el,
            { yPercent: -amount },
            {
              yPercent: amount,
              ease: 'none',
              scrollTrigger: {
                trigger: el.closest('section, footer') || el,
                start,
                end,
                scrub,
              },
            }
          );
        });
      };

      mm.add(MOTION.queries.desktop, () => applyParallax(1));
      mm.add(MOTION.queries.mobile, () => applyParallax(0.35));
    },
    { scope: scopeRef, dependencies }
  );
}
