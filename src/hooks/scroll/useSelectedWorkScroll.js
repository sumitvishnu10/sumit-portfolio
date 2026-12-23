import {
  gsap,
  useGSAP,
  ScrollTrigger,
  SplitText,
  MOTION,
  getQuery,
} from '../../config/motion';

/**
 * Selected Work Split Title Blocks:
 * - Two giant titles slide from opposite sides (xPercent -40 / +40 -> 0).
 * - Accent scribble underline draws.
 * - Flanking cards rise with stagger and settle; descriptions fade up.
 */
export function useSplitWorkScroll(sectionRef) {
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
          const swCfg = MOTION.selectedWork;

          if (reduced) {
            gsap.from('.split-flank, .split-block-card', {
              opacity: 0,
              duration: MOTION.duration.reducedFade,
              ease: MOTION.ease.gentle,
              clearProps: 'opacity',
              scrollTrigger: { trigger: root, start: 'top 85%', once: true },
            });
            return undefined;
          }

          const flanks = root.querySelectorAll('.split-flank');
          if (flanks.length) {
            gsap.from(flanks, {
              y: desktop ? swCfg.flankRiseY : 32,
              opacity: 0,
              duration: MOTION.duration.slow,
              stagger: swCfg.flankStagger,
              ease: MOTION.ease.expo,
              clearProps: 'transform,opacity',
              scrollTrigger: { trigger: root, start: 'top 82%', once: true },
            });
          }

          const cards = Array.from(root.querySelectorAll('.split-block-card'));
          cards.forEach((card) => {
            const line1 = card.querySelector('.split-line-1');
            const line2 = card.querySelector('.split-line-2');
            const scribble = card.querySelector('.split-scribble-path');
            const meta = card.querySelectorAll('.split-block-desc, .split-block-cta');

            const tl = gsap.timeline({
              scrollTrigger: { trigger: card, start: 'top 82%', once: true },
            });

            if (line1) {
              tl.from(
                line1,
                {
                  xPercent: desktop ? -swCfg.titleSlideXPercent : -22,
                  opacity: 0,
                  duration: MOTION.duration.base,
                  ease: MOTION.ease.expo,
                  clearProps: 'transform,opacity',
                },
                0
              );
            }
            if (line2) {
              tl.from(
                line2,
                {
                  xPercent: desktop ? swCfg.titleSlideXPercent : 22,
                  opacity: 0,
                  duration: MOTION.duration.base,
                  ease: MOTION.ease.expo,
                  clearProps: 'transform,opacity',
                },
                0.08
              );
            }
            if (scribble) {
              const len = scribble.getTotalLength?.() || 240;
              gsap.set(scribble, { strokeDasharray: len, strokeDashoffset: len });
              tl.to(scribble, { strokeDashoffset: 0, duration: 0.9, ease: MOTION.ease.inOut }, 0.2);
            }
            tl.from(
              meta,
              {
                y: 18,
                opacity: 0,
                duration: 0.65,
                stagger: 0.08,
                ease: MOTION.ease.out,
                clearProps: 'transform,opacity',
              },
              0.25
            );
          });

          const hoverCleanups = [];
          if (desktop) {
            cards.forEach((card) => {
              const title = card.querySelector('.split-block-title');
              const arrow = card.querySelector('.split-block-arrow');
              const splitChars = title ? new SplitText(title, { type: 'chars' }) : null;

              const onEnter = () => {
                if (splitChars?.chars?.length) {
                  gsap.to(splitChars.chars, { y: -8, duration: 0.35, stagger: 0.012, ease: MOTION.ease.out, overwrite: 'auto' });
                }
                if (arrow) gsap.to(arrow, { x: 6, duration: 0.3, ease: MOTION.ease.out, overwrite: 'auto' });
              };
              const onLeave = () => {
                if (splitChars?.chars?.length) {
                  gsap.to(splitChars.chars, { y: 0, duration: 0.35, stagger: 0.01, ease: MOTION.ease.out, overwrite: 'auto' });
                }
                if (arrow) gsap.to(arrow, { x: 0, duration: 0.3, ease: MOTION.ease.out, overwrite: 'auto' });
              };

              card.addEventListener('mouseenter', onEnter);
              card.addEventListener('mouseleave', onLeave);
              hoverCleanups.push(() => {
                card.removeEventListener('mouseenter', onEnter);
                card.removeEventListener('mouseleave', onLeave);
                splitChars?.revert();
              });
            });
          }

          return () => {
            hoverCleanups.forEach((fn) => fn());
          };
        }
      );
    },
    { scope: sectionRef }
  );
}

/**
 * Open Source GitHub cards ScrollTrigger.batch staggered reveal.
 */
export function useSelectedWorkScroll(sectionRef) {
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
          const { reduced } = ctx.conditions;
          const cards = Array.from(root.querySelectorAll('.gh-card'));

          if (reduced) {
            gsap.from(cards, {
              opacity: 0,
              duration: MOTION.duration.reducedFade,
              ease: MOTION.ease.gentle,
              clearProps: 'opacity',
              scrollTrigger: { trigger: root, start: 'top 85%', once: true },
            });
            return undefined;
          }

          gsap.set(cards, { y: 32, opacity: 0 });
          const batches = ScrollTrigger.batch(cards, {
            start: 'top 88%',
            once: true,
            onEnter: (batch) => {
              gsap.to(batch, {
                y: 0,
                opacity: 1,
                duration: MOTION.duration.base,
                stagger: 0.07,
                ease: MOTION.ease.out,
                clearProps: 'transform,opacity',
              });
            },
          });

          return () => {
            batches.forEach((t) => t.kill());
            gsap.set(cards, { clearProps: 'transform,opacity' });
          };
        }
      );
    },
    { scope: sectionRef }
  );
}
