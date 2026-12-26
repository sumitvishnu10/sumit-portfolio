import { gsap, useGSAP, MOTION } from '../config/motion';

/**
 * Magnetic cursor attraction (80px proximity + elastic return) on fine-pointer desktop only.
 */
export function useMagnetic(scopeRef, selector = '[data-magnetic]', dependencies = []) {
  useGSAP(
    () => {
      if (!MOTION.toggles.magnetic || !scopeRef?.current) return;
      const mm = gsap.matchMedia();

      mm.add(`${MOTION.queries.finePointer} and ${MOTION.queries.desktop}`, () => {
        const targets = Array.from(scopeRef.current.querySelectorAll(selector));
        if (!targets.length) return;

        const radius = MOTION.distances.magneticRadius;
        const strength = MOTION.distances.magneticStrength;

        const items = targets.map((el) => ({
          el,
          active: false,
          xTo: gsap.quickTo(el, 'x', { duration: 0.45, ease: MOTION.ease.magnetic }),
          yTo: gsap.quickTo(el, 'y', { duration: 0.45, ease: MOTION.ease.magnetic }),
        }));

        let rafId = null;
        let lastX = 0;
        let lastY = 0;

        const update = () => {
          rafId = null;
          items.forEach((item) => {
            const rect = item.el.getBoundingClientRect();
            const pad = radius;
            if (
              lastX >= rect.left - pad &&
              lastX <= rect.right + pad &&
              lastY >= rect.top - pad &&
              lastY <= rect.bottom + pad
            ) {
              const cx = rect.left + rect.width / 2;
              const cy = rect.top + rect.height / 2;
              const dx = lastX - cx;
              const dy = lastY - cy;
              const dist = Math.hypot(dx, dy);
              if (dist <= radius + Math.max(rect.width, rect.height) * 0.4) {
                item.active = true;
                item.xTo(dx * strength);
                item.yTo(dy * strength);
                return;
              }
            }
            if (item.active) {
              item.active = false;
              item.xTo(0);
              item.yTo(0);
            }
          });
        };

        const onPointerMove = (e) => {
          lastX = e.clientX;
          lastY = e.clientY;
          if (!rafId) rafId = requestAnimationFrame(update);
        };

        const resetAll = () => {
          items.forEach((item) => {
            if (!item.active) return;
            item.active = false;
            item.xTo(0);
            item.yTo(0);
          });
        };

        window.addEventListener('pointermove', onPointerMove, { passive: true });
        document.addEventListener('pointerleave', resetAll);

        return () => {
          if (rafId) cancelAnimationFrame(rafId);
          window.removeEventListener('pointermove', onPointerMove);
          document.removeEventListener('pointerleave', resetAll);
          items.forEach(({ el }) => gsap.set(el, { clearProps: 'x,y' }));
        };
      });
    },
    { scope: scopeRef, dependencies }
  );
}
