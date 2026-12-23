import {
  gsap,
  useGSAP,
  ScrollTrigger,
  SplitText,
  MOTION,
  getQuery,
} from '../../config/motion';

/**
 * Step 4 — Split Titles ("SELECTED WORK / OPEN SOURCE"):
 * - Line 1 scrubs xPercent -45 -> 0, Line 2 scrubs +45 -> 0 (start top 90%, end top 40%), opacity 0 -> 1.
 * - Lime scribble SVG stroke-dashoffset draws over 1.0s when centered.
 * - Flanking cards slide from screen edges (+/-30vw -> 0) with rotation settle (+/-4deg -> 0).
 * - Stack transition into #projects: scales to 0.94, dims, and translates -6vh while #projects overlaps cleanly.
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

          const stage = root.querySelector('.split-stage');
          const leftFlank = root.querySelector('.split-flank--left');
          const rightFlank = root.querySelector('.split-flank--right');
          const scrubTweens = [];

          // Flanking cards slide from screen edges with rotation settle
          if (leftFlank) {
            scrubTweens.push(
              gsap.fromTo(
                leftFlank,
                {
                  x: desktop ? `-${swCfg.flankSlideVw}vw` : '-14vw',
                  rotation: desktop ? -swCfg.flankRotateDeg : -2,
                  opacity: 0.2,
                },
                {
                  x: 0,
                  rotation: 0,
                  opacity: 1,
                  ease: MOTION.ease.scrub,
                  scrollTrigger: {
                    trigger: root,
                    start: 'top 90%',
                    end: 'top 38%',
                    scrub: 0.5,
                  },
                }
              )
            );
          }

          if (rightFlank) {
            scrubTweens.push(
              gsap.fromTo(
                rightFlank,
                {
                  x: desktop ? `${swCfg.flankSlideVw}vw` : '14vw',
                  rotation: desktop ? swCfg.flankRotateDeg : 2,
                  opacity: 0.2,
                },
                {
                  x: 0,
                  rotation: 0,
                  opacity: 1,
                  ease: MOTION.ease.scrub,
                  scrollTrigger: {
                    trigger: root,
                    start: 'top 90%',
                    end: 'top 38%',
                    scrub: 0.5,
                  },
                }
              )
            );
          }

          const cards = Array.from(root.querySelectorAll('.split-block-card'));
          cards.forEach((card) => {
            const line1 = card.querySelector('.split-line-1');
            const line2 = card.querySelector('.split-line-2');
            const scribble = card.querySelector('.split-scribble-path');
            const meta = card.querySelectorAll('.split-block-desc, .split-block-cta');

            if (line1) {
              scrubTweens.push(
                gsap.fromTo(
                  line1,
                  { xPercent: desktop ? -swCfg.titleSlideXPercent : -24, opacity: 0 },
                  {
                    xPercent: 0,
                    opacity: 1,
                    ease: MOTION.ease.scrub,
                    scrollTrigger: {
                      trigger: card,
                      start: 'top 92%',
                      end: 'top 52%',
                      scrub: 0.4,
                    },
                  }
                )
              );
            }

            if (line2) {
              scrubTweens.push(
                gsap.fromTo(
                  line2,
                  { xPercent: desktop ? swCfg.titleSlideXPercent : 24, opacity: 0 },
                  {
                    xPercent: 0,
                    opacity: 1,
                    ease: MOTION.ease.scrub,
                    scrollTrigger: {
                      trigger: card,
                      start: 'top 92%',
                      end: 'top 52%',
                      scrub: 0.4,
                    },
                  }
                )
              );
            }

            if (scribble) {
              const len = scribble.getTotalLength?.() || 460;
              gsap.set(scribble, { strokeDasharray: len, strokeDashoffset: len });
              gsap.to(scribble, {
                strokeDashoffset: 0,
                duration: swCfg.scribbleDuration,
                ease: MOTION.ease.inOut,
                scrollTrigger: {
                  trigger: card,
                  start: 'top 64%',
                  once: true,
                },
              });
            }

            if (meta.length) {
              gsap.from(meta, {
                y: 18,
                opacity: 0,
                duration: 0.65,
                stagger: 0.08,
                ease: MOTION.ease.out,
                clearProps: 'transform,opacity',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 76%',
                  once: true,
                },
              });
            }
          });

          // Stack transition into #projects (desktop): scale 0.94, dim, -6vh while #projects overlaps with 24px -> 0 corners
          const projectsSec = document.getElementById('projects');
          if (desktop && stage && projectsSec) {
            scrubTweens.push(
              gsap.to(stage, {
                scale: swCfg.stackScaleEnd,
                yPercent: swCfg.stackYEndVh,
                opacity: swCfg.stackOpacityEnd,
                transformOrigin: 'center bottom',
                ease: MOTION.ease.scrub,
                scrollTrigger: {
                  trigger: projectsSec,
                  start: 'top bottom',
                  end: 'top top',
                  scrub: true,
                },
              })
            );

            scrubTweens.push(
              gsap.fromTo(
                projectsSec,
                { clipPath: 'inset(0% 0% 0% 0% round 24px 24px 0px 0px)' },
                {
                  clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)',
                  ease: MOTION.ease.scrub,
                  scrollTrigger: {
                    trigger: projectsSec,
                    start: 'top bottom',
                    end: 'top 15%',
                    scrub: true,
                  },
                }
              )
            );
          }

          const hoverCleanups = [];
          if (desktop) {
            cards.forEach((card) => {
              const title = card.querySelector('.split-block-title');
              const arrow = card.querySelector('.split-block-arrow');
              const splitChars = title ? new SplitText(title, { type: 'chars' }) : null;

              const onEnter = () => {
                if (arrow) {
                  gsap.to(arrow, { x: 6, duration: 0.28, ease: MOTION.ease.out });
                }
                if (splitChars?.chars?.length) {
                  gsap.to(splitChars.chars, {
                    y: -4,
                    stagger: { amount: 0.16, from: 'start' },
                    duration: 0.28,
                    ease: MOTION.ease.out,
                  });
                }
              };

              const onLeave = () => {
                if (arrow) {
                  gsap.to(arrow, { x: 0, duration: 0.28, ease: MOTION.ease.out });
                }
                if (splitChars?.chars?.length) {
                  gsap.to(splitChars.chars, {
                    y: 0,
                    stagger: { amount: 0.12, from: 'end' },
                    duration: 0.28,
                    ease: MOTION.ease.out,
                  });
                }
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
            scrubTweens.forEach((t) => t?.kill());
            hoverCleanups.forEach((fn) => fn());
            gsap.set([stage, leftFlank, rightFlank, projectsSec].filter(Boolean), {
              clearProps: 'transform,opacity,clipPath',
            });
          };
        }
      );
    },
    { scope: sectionRef }
  );
}

/**
 * GitHub Open Source section batched card reveals.
 */
export function useSelectedWorkScroll(sectionRef) {
  useGSAP(
    () => {
      const root = sectionRef.current;
      if (!root) return undefined;

      const mm = gsap.matchMedia();

      mm.add(
        {
          allow: getQuery('allowMotion'),
          reduced: getQuery('reduced'),
        },
        (ctx) => {
          const { reduced } = ctx.conditions;
          const cards = root.querySelectorAll('.gh-card');
          if (!cards.length) return undefined;

          if (reduced) {
            gsap.from(cards, {
              opacity: 0,
              duration: MOTION.duration.reducedFade,
              ease: MOTION.ease.gentle,
              clearProps: 'opacity',
              scrollTrigger: { trigger: '.gh-grid', start: 'top 86%', once: true },
            });
            return undefined;
          }

          gsap.set(cards, { opacity: 0, y: 32 });
          const triggers = ScrollTrigger.batch(cards, {
            start: 'top 88%',
            once: true,
            onEnter: (batch) =>
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                duration: 0.75,
                stagger: { amount: 0.3, from: 'start' },
                ease: MOTION.ease.out,
                clearProps: 'transform,opacity',
                overwrite: 'auto',
              }),
          });

          return () => {
            triggers.forEach((t) => t.kill());
            gsap.set(cards, { clearProps: 'transform,opacity' });
          };
        }
      );
    },
    { scope: sectionRef }
  );
}
