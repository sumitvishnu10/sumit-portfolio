import {
  gsap,
  useGSAP,
  ScrollTrigger,
  MOTION,
  getQuery,
} from '../../config/motion';
import { usePanelReveal } from './usePanelReveal';

/**
 * Celebrate fanned cards:
 * - Initial stack rotated -13.5..+13.5deg (transform-origin bottom center).
 * - Scroll scrub blooms into arched pyramid fan cleanly.
 * - Hover lifts hovered card and straightens it while neighbors gracefully part outward.
 */
export function useCelebrateScroll(sectionRef, fanSpecs = []) {
  usePanelReveal(sectionRef);

  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return undefined;

      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: getQuery('desktop'),
          tabletFan: '(min-width: 640px) and (max-width: 1023px)',
          mobile: '(max-width: 639px)',
          reduced: getQuery('reduced'),
        },
        (ctx) => {
          const { desktop, tabletFan, mobile, reduced } = ctx.conditions;
          const cards = Array.from(root.querySelectorAll('.celebrate-fan-card'));
          const stage = root.querySelector('.celebrate-fan-stage');
          const cfg = MOTION.celebrate;

          if (reduced) {
            gsap.from(cards, {
              opacity: 0,
              duration: MOTION.duration.reducedFade,
              ease: MOTION.ease.gentle,
              clearProps: 'opacity',
              scrollTrigger: { trigger: '.celebrate-fan-stage', start: 'top 85%', once: true },
            });
            return undefined;
          }

          // Clip-path + inner scale 1.1 -> 1 batched wave reveal
          const boxes = cards.map((c) => c.querySelector('.media-slot-box')).filter(Boolean);
          gsap.set(boxes, { clipPath: 'inset(100% 0% 0% 0%)', scale: cfg.tileInnerScaleFrom });

          const batchTrigs = ScrollTrigger.batch(cards, {
            start: 'top 86%',
            once: true,
            onEnter: (batch) => {
              const batchBoxes = batch.map((c) => c.querySelector('.media-slot-box')).filter(Boolean);
              gsap.to(batchBoxes, {
                clipPath: 'inset(0% 0% 0% 0%)',
                scale: 1,
                duration: MOTION.duration.base,
                stagger: cfg.tileStagger,
                ease: MOTION.ease.expo,
                clearProps: 'clipPath,transform',
              });
            },
          });

          const cleanups = [];
          let fanTl = null;

          if (stage && cards.length) {
            const fanScale = desktop ? 1 : tabletFan ? 0.78 : mobile ? 0.74 : 0.85;
            const gatherStep = desktop ? -14 : tabletFan ? -18 : -22;
            const archScale = desktop ? 1 : tabletFan ? 0.72 : 0.56;

            // Stacked upright deck on initial arrival (like landonorris.com mobile & desktop)
            cards.forEach((card, idx) => {
              const spec = fanSpecs[idx] || {};
              gsap.set(card, {
                zIndex: spec.archZ ?? idx + 1,
                rotation: 0,
                y: 0,
                x: (idx - 2.5) * gatherStep,
                scale: idx === 3 ? 1 : 0.94,
              });
            });

            // Smooth scroll bloom into the arched pyramid fan on EVERY device
            fanTl = gsap.timeline({
              scrollTrigger: {
                trigger: stage,
                start: 'top 92%',
                end: 'top 44%',
                scrub: 0.45,
              },
            });

            cards.forEach((card, idx) => {
              const spec = fanSpecs[idx] || {};
              fanTl.to(
                card,
                {
                  rotation: (spec.baseRot ?? 0) * fanScale,
                  y: (spec.archY ?? 0) * archScale,
                  x: 0,
                  scale: 1,
                  duration: 1,
                  ease: 'power2.out',
                },
                0
              );
            });

            // Interactive deck-parting hover/tap effect on desktop, tablet, and mobile:
            let activeTapIdx = -1;
            const focusCard = (idx) => {
              cards.forEach((other, oIdx) => {
                const inner = other.querySelector('.media-slot');
                if (!inner) return;

                if (oIdx === idx) {
                  const baseRot = (fanSpecs[oIdx]?.baseRot ?? 0) * fanScale;
                  gsap.to(inner, {
                    x: 0,
                    y: desktop ? -26 : -16,
                    rotation: -baseRot * 0.45,
                    scale: 1.05,
                    duration: 0.42,
                    ease: 'power3.out',
                    overwrite: 'auto',
                  });
                } else {
                  const dir = oIdx < idx ? -1 : 1;
                  const dist = Math.abs(oIdx - idx);
                  const pushStep = desktop ? 1 : 0.45;
                  const pushX = dir * (dist === 1 ? 38 : Math.max(20, 40 - dist * 5)) * pushStep;
                  const pushY = dist === 1 ? 4 : 0;
                  const tilt = dir * (dist === 1 ? 3.2 : 1.8) * fanScale;
                  gsap.to(inner, {
                    x: pushX,
                    y: pushY,
                    rotation: tilt,
                    scale: 0.99,
                    duration: 0.46,
                    ease: 'power3.out',
                    overwrite: 'auto',
                  });
                }
              });
            };

            const resetCards = () => {
              cards.forEach((other) => {
                const inner = other.querySelector('.media-slot');
                if (!inner) return;
                gsap.to(inner, {
                  x: 0,
                  y: 0,
                  rotation: 0,
                  scale: 1,
                  duration: 0.5,
                  ease: 'power3.out',
                  overwrite: 'auto',
                });
              });
            };

            cards.forEach((card, idx) => {
              const onEnter = () => focusCard(idx);
              const onLeave = () => resetCards();
              const onClick = () => {
                if (activeTapIdx === idx) {
                  activeTapIdx = -1;
                  resetCards();
                } else {
                  activeTapIdx = idx;
                  focusCard(idx);
                }
              };

              card.addEventListener('mouseenter', onEnter);
              card.addEventListener('mouseleave', onLeave);
              card.addEventListener('click', onClick);
              cleanups.push(() => {
                card.removeEventListener('mouseenter', onEnter);
                card.removeEventListener('mouseleave', onLeave);
                card.removeEventListener('click', onClick);
              });
            });
          }

          return () => {
            batchTrigs.forEach((t) => t.kill());
            fanTl?.scrollTrigger?.kill();
            fanTl?.kill();
            cleanups.forEach((fn) => fn());
            const inners = cards.map((c) => c.querySelector('.media-slot')).filter(Boolean);
            gsap.set([...cards, ...boxes, ...inners], { clearProps: 'transform,opacity,clipPath,zIndex' });
          };
        }
      );
    },
    { scope: sectionRef }
  );
}

