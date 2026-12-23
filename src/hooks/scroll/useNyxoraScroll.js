import {
  gsap,
  useGSAP,
  ScrollTrigger,
  MOTION,
  getQuery,
} from '../../config/motion';

/**
 * Step 8 — Socials / Nyxora fanned cards:
 * - Initial stack rotated -18..+18deg (transform-origin bottom center).
 * - Scroll scrub spreads wider (rotation up to +/-26deg, horizontal spread) then settles flat by 60% progress.
 * - Hover lifts hovered card (y -24) and straightens it to 0deg while neighbors push away.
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
          let fanTl = null;

          if (desktop && stage && cards.length) {
            // Set initial -18..+18deg fan around bottom center
            cards.forEach((card, idx) => {
              gsap.set(card, { rotation: fanSpecs[idx]?.baseRot ?? 0, x: 0 });
            });

            fanTl = gsap.timeline({
              scrollTrigger: {
                trigger: stage,
                start: 'top 85%',
                end: 'top 15%',
                scrub: 0.45,
              },
            });

            // Phase 1 (0 -> 0.45): spread wider to +/-26deg and 6-9vw out
            cards.forEach((card, idx) => {
              const spec = fanSpecs[idx];
              fanTl.to(
                card,
                {
                  rotation: spec?.spreadRot ?? 0,
                  x: spec?.spreadX ?? 0,
                  duration: 0.45,
                  ease: 'none',
                },
                0
              );
              // Phase 2 (0.45 -> 0.65): settle flat cleanly at ~60% progress
              fanTl.to(
                card,
                {
                  rotation: 0,
                  x: spec?.flatX ?? 0,
                  duration: 0.25,
                  ease: 'power1.out',
                },
                0.45
              );
            });

            // Hold rest of scrub cleanly flat
            fanTl.to({}, { duration: 0.3 }, 0.7);

            cards.forEach((card, idx) => {
              const onEnter = () => {
                cards.forEach((other, oIdx) => {
                  const pushX = oIdx < idx ? -22 : oIdx > idx ? 22 : 0;
                  const inner = other.querySelector('.media-slot');
                  if (!inner) return;
                  gsap.to(inner, {
                    x: pushX,
                    y: other === card ? ncfg.fanHoverY : 0,
                    rotation: other === card ? -(gsap.getProperty(other, 'rotation') || 0) : 0,
                    scale: other === card ? 1.06 : 0.97,
                    opacity: other === card ? 1 : 0.68,
                    duration: 0.34,
                    ease: MOTION.ease.out,
                    overwrite: 'auto',
                  });
                });
              };
              const onLeave = () => {
                cards.forEach((other) => {
                  const inner = other.querySelector('.media-slot');
                  if (!inner) return;
                  gsap.to(inner, {
                    x: 0,
                    y: 0,
                    rotation: 0,
                    scale: 1,
                    opacity: 1,
                    duration: 0.34,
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
            fanTl?.scrollTrigger?.kill();
            fanTl?.kill();
            cleanups.forEach((fn) => fn());
            gsap.set([...cards, ...boxes], { clearProps: 'transform,opacity,clipPath' });
          };
        }
      );
    },
    { scope: sectionRef }
  );
}
