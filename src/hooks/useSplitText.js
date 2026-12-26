import { gsap, useGSAP, SplitText, MOTION, getQuery } from '../config/motion';

/**
 * Masked SplitText line reveal triggered once on scroll (or immediately on subpages).
 */
export function useSplitText(
  scopeRef,
  selector,
  {
    start = 'top 85%',
    stagger = MOTION.stagger.lines,
    duration = MOTION.duration.base,
    scroll = true,
    delay = 0,
    dependencies = [],
  } = {}
) {
  useGSAP(
    () => {
      if (!scopeRef?.current) return;
      const targets = scopeRef.current.querySelectorAll(selector);
      if (!targets.length) return;

      const mm = gsap.matchMedia();

      mm.add(getQuery('allowMotion'), () => {
        const split = new SplitText(targets, {
          type: 'lines',
          mask: 'lines',
        });

        const animConfig = {
          yPercent: MOTION.distances.headingYPercent,
          opacity: 0,
          duration,
          stagger,
          delay,
          ease: MOTION.ease.expo,
          clearProps: 'transform,opacity',
        };

        if (scroll) {
          animConfig.scrollTrigger = {
            trigger: targets[0],
            start,
            once: true,
          };
        }

        gsap.from(split.lines, animConfig);

        return () => split.revert();
      });

      mm.add(getQuery('reduced'), () => {
        const animConfig = {
          opacity: 0,
          duration: MOTION.duration.reducedFade,
          ease: MOTION.ease.gentle,
          clearProps: 'opacity',
        };
        if (scroll) {
          animConfig.scrollTrigger = {
            trigger: targets[0],
            start,
            once: true,
          };
        }
        gsap.from(targets, animConfig);
      });
    },
    { scope: scopeRef, dependencies, revertOnUpdate: true }
  );
}
