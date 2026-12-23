import {
  gsap,
  useGSAP,
  ScrollTrigger,
  MOTION,
  getQuery,
} from '../../config/motion';

/**
 * Nyxora & Socials fanned cards scroll effects:
 * - Staggered ScrollTrigger.batch clip-path wave (inset(100%) -> inset(0)) + inner scale 1.1 -> 1.
 * - Slow desktop parallax (+/-10 yPercent) + fan spread/hover.
 */
export function useNyxoraScroll(sectionRef, fanSpecs = []) {
  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return undefined;

      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: getQuery('desktop'),
          mobile: getQuery('mobile'),
          reduced: getQuery('reduced'),
        },
        (ctx) => {
          const { desktop, reduced } = ctx.conditions;
          const cards = Array.from(root.querySelectorAll('.ns-fan-card'));
          const stage = root.querySelector('.ns-fan-stage');
          const ncfg = MOTION.nyxora;

          if (reduced) {
            gsap.from(cards, {
              opacity: 0,
              duration: MOTION.duration.reducedFade,
              ease: MOTION.ease.gentle,
              clearProps: 'opacity',
              scrollTrigger: { trigger: '.ns-fan-stage', start: 'top 85%', once: true },
            });
            return undefined;
          }

          // Clip-path + inner scale 1.1 -> 1 batched wave reveal
          const boxes = cards.map((c) => c.querySelector('.media-slot-box')).filter(Boolean);
          gsap.set(boxes, { clipPath: 'inset(100% 0% 0% 0%)', scale: ncfg.tileInnerScaleFrom });

          const batchTrigs = ScrollTrigger.batch(cards, {
            start: 'top 86%',
            once: true,
            onEnter: (batch) => {
              const batchBoxes = batch.map((c) => c.querySelector('.media-slot-box')).filter(Boolean);
              gsap.to(batchBoxes, {
                clipPath: 'inset(0% 0% 0% 0%)',
                scale: 1,
                duration: MOTION.duration.base,
                stagger: ncfg.tileStagger,
                ease: MOTION.ease.expo,
                clearProps: 'clipPath,transform',
              });
            },
          });

          const cleanups = [];
          const scrubTweens = [];

          if (desktop && stage && cards.length) {
            cards.forEach((card, idx) => {
              const spec = fanSpecs[idx];
              const yDir = idx % 2 === 0 ? -ncfg.tileParallaxYPercent : ncfg.tileParallaxYPercent;
              scrubTweens.push(
                gsap.fromTo(
                  card,
                  { rotation: (spec?.baseRot ?? 0) * 0.45, x: 0, yPercent: -yDir * 0.5 },
                  {
                    rotation: spec?.spreadRot ?? 0,
                    x: spec?.spreadX ?? 0,
                    yPercent: yDir,
                    ease: MOTION.ease.scrub,
                    scrollTrigger: {
                      trigger: stage,
                      start: 'top 85%',
                      end: 'bottom 25%',
                      scrub: true,
                    },
                  }
                )
              );

              const onEnter = () => {
                cards.forEach((other, oIdx) => {
                  const offset = oIdx < idx ? -22 : oIdx > idx ? 22 : 0;
                  gsap.to(other, {
                    x: (fanSpecs[oIdx]?.spreadX ?? 0) + offset,
                    y: other === card ? -28 : 0,
                    scale: other === card ? 1.07 : 0.96,
                    opacity: other === card ? 1 : 0.65,
                    duration: 0.38,
                    ease: MOTION.ease.out,
                    overwrite: 'auto',
                  });
                });
              };
              const onLeave = () => {
                cards.forEach((other, oIdx) => {
                  gsap.to(other, {
                    x: fanSpecs[oIdx]?.spreadX ?? 0,
                    y: 0,
                    scale: 1,
                    opacity: 1,
                    duration: 0.38,
                    ease: MOTION.ease.out,
                    overwrite: 'auto',
                  });
                });
              };

              card.addEventListener('mouseenter', onEnter);
              card.addEventListener('mouseleave', onLeave);
              cleanups.push(() => {
                card.removeEventListener('mouseenter', onEnter);
                card.removeEventListener('mouseleave', onLeave);
              });
            });
          }

          return () => {
            batchTrigs.forEach((t) => t.kill());
            scrubTweens.forEach((t) => t.kill());
            cleanups.forEach((fn) => fn());
            gsap.set([...cards, ...boxes], { clearProps: 'transform,opacity,clipPath' });
          };
        }
      );
    },
    { scope: sectionRef }
  );
}
