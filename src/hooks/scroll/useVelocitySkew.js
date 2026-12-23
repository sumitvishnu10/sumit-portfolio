import {
  gsap,
  useGSAP,
  ScrollTrigger,
  MOTION,
  getQuery,
  getLenisInstance,
} from '../../config/motion';

/**
 * Shared scroll-velocity skew helper: reads Lenis velocity (or ScrollTrigger velocity fallback)
 * and drives skewX clamped to +/-4deg on any element marked with [data-velocity], easing back to 0.
 */
export function useVelocitySkew(scopeRef) {
  useGSAP(
    () => {
      const root = scopeRef.current;
      if (!root) return undefined;

      const mm = gsap.matchMedia();
      mm.add(getQuery('desktop'), () => {
        const targets = Array.from(root.querySelectorAll('[data-velocity]'));
        if (!targets.length) return undefined;

        const setters = targets.map((el) => gsap.quickSetter(el, 'skewX', 'deg'));
        const skewState = { val: 0 };
        let lastFallbackVel = 0;

        const velTrig = ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            lastFallbackVel = self.getVelocity();
          },
        });

        const tick = () => {
          const lenis = getLenisInstance();
          const rawVel = lenis && Math.abs(lenis.velocity) > 0.02
            ? lenis.velocity * 0.24
            : lastFallbackVel / 420;
          const clampedTarget = gsap.utils.clamp(
            -MOTION.distances.skewMax,
            MOTION.distances.skewMax,
            rawVel
          );

          skewState.val += (clampedTarget - skewState.val) * 0.16;
          lastFallbackVel *= 0.88;

          const output = Math.abs(skewState.val) < 0.02 ? 0 : skewState.val;
          for (let i = 0; i < setters.length; i += 1) {
            setters[i](output);
          }
        };

        gsap.ticker.add(tick);

        return () => {
          gsap.ticker.remove(tick);
          velTrig.kill();
          gsap.set(targets, { clearProps: 'skewX' });
        };
      });
    },
    { scope: scopeRef }
  );
}
