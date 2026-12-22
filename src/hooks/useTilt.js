import { gsap, useGSAP, MOTION } from '../config/motion';

/**
 * 3D perspective cursor tilt (max 6deg) and moving spotlight glare on desktop cards.
 */
export function useTilt(
  scopeRef,
  cardSelector,
  { innerSelector = '.tilt-inner', maxTilt = MOTION.distances.tiltMax, dependencies = [] } = {}
) {
  useGSAP(
    () => {
      if (!MOTION.toggles.tilt || !scopeRef?.current) return;
      const mm = gsap.matchMedia();

      mm.add(`${MOTION.queries.finePointer} and ${MOTION.queries.allowMotion}`, () => {
        const cards = Array.from(scopeRef.current.querySelectorAll(cardSelector));
        if (!cards.length) return;

        const cleanups = [];

        cards.forEach((card) => {
          const inner = card.querySelector(innerSelector) || card;
          const rxTo = gsap.quickTo(inner, 'rotationX', { duration: 0.35, ease: MOTION.ease.out });
          const ryTo = gsap.quickTo(inner, 'rotationY', { duration: 0.35, ease: MOTION.ease.out });
          const yTo = gsap.quickTo(inner, 'y', { duration: 0.35, ease: MOTION.ease.out });
          let rafId = null;

          gsap.set(inner, {
            transformPerspective: MOTION.distances.tiltPerspective,
            transformStyle: 'preserve-3d',
          });

          const onMove = (e) => {
            if (rafId) return;
            rafId = requestAnimationFrame(() => {
              rafId = null;
              const rect = card.getBoundingClientRect();
              if (!rect.width || !rect.height) return;
              const px = gsap.utils.clamp(0, 1, (e.clientX - rect.left) / rect.width);
              const py = gsap.utils.clamp(0, 1, (e.clientY - rect.top) / rect.height);

              ryTo((px - 0.5) * maxTilt * 2);
              rxTo((0.5 - py) * maxTilt * 2);
              yTo(-4);
              card.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`);
              card.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`);
              card.style.setProperty('--glare-opacity', '1');
            });
          };

          const onLeave = () => {
            if (rafId) {
              cancelAnimationFrame(rafId);
              rafId = null;
            }
            rxTo(0);
            ryTo(0);
            yTo(0);
            card.style.setProperty('--glare-opacity', '0');
          };

          card.addEventListener('pointermove', onMove);
          card.addEventListener('pointerleave', onLeave);

          cleanups.push(() => {
            if (rafId) cancelAnimationFrame(rafId);
            card.removeEventListener('pointermove', onMove);
            card.removeEventListener('pointerleave', onLeave);
            gsap.set(inner, { clearProps: 'transform,transformPerspective,transformStyle' });
            card.style.removeProperty('--glare-x');
            card.style.removeProperty('--glare-y');
            card.style.removeProperty('--glare-opacity');
          });
        });

        return () => cleanups.forEach((fn) => fn());
      });
    },
    { scope: scopeRef, dependencies }
  );
}
