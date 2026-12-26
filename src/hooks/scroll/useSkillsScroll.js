import {
  gsap,
  useGSAP,
  ScrollTrigger,
  SplitText,
  MOTION,
  getQuery,
  getLenisInstance,
} from '../../config/motion';
import { usePanelReveal } from './usePanelReveal';

/**
 * Skills section scroll & hover effects:
 * - Heading mask reveal + "&" bounce.
 * - Category cards ScrollTrigger.batch stagger + chip pop (0.8 -> 1, back.out) once.
 * - Outline strip scroll-velocity reactive marquee.
 * - Desktop-only card dim & pill lift hovers.
 */
export function useSkillsScroll(sectionRef, outlineTrackRef) {
  usePanelReveal(sectionRef);

  useGSAP(
    () => {
      const root = sectionRef.current;
      const track = outlineTrackRef.current;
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

          if (reduced) {
            gsap.from('.sc-heading, .sc-group-card', {
              opacity: 0,
              duration: MOTION.duration.reducedFade,
              ease: MOTION.ease.gentle,
              clearProps: 'opacity',
              scrollTrigger: { trigger: root, start: 'top 85%', once: true },
            });
            return undefined;
          }

          const splitMain = new SplitText('.sc-heading-main', { type: 'lines', mask: 'lines' });
          gsap
            .timeline({
              scrollTrigger: { trigger: '.sc-heading', start: 'top 85%', once: true },
            })
            .from(splitMain.lines, {
              yPercent: 110,
              duration: MOTION.duration.base,
              ease: MOTION.ease.expo,
              clearProps: 'transform',
            })
            .from(
              '.sc-heading-amp-symbol',
              {
                scale: 0.4,
                rotation: -20,
                opacity: 0,
                duration: 0.85,
                ease: MOTION.ease.magnetic,
                clearProps: 'transform,opacity',
              },
              '-=0.55'
            );

          // Batched Category cards + inner chip pop (scale 0.8 -> 1, back.out) once
          const groupCards = Array.from(root.querySelectorAll('.sc-group-card'));
          gsap.set(groupCards, { y: MOTION.skills.cardY, opacity: 0 });
          const batchTrig = ScrollTrigger.batch(groupCards, {
            start: 'top 86%',
            once: true,
            onEnter: (batch) => {
              gsap.to(batch, {
                y: 0,
                opacity: 1,
                duration: MOTION.skills.cardDuration,
                stagger: MOTION.skills.cardStagger,
                ease: MOTION.ease.out,
                clearProps: 'transform,opacity',
              });
              batch.forEach((card) => {
                const pills = card.querySelectorAll('.sc-group-pill');
                if (pills.length) {
                  gsap.from(pills, {
                    scale: 0.8,
                    opacity: 0,
                    duration: 0.42,
                    stagger: MOTION.skills.chipStagger,
                    ease: MOTION.ease.pop,
                    clearProps: 'transform,opacity',
                  });
                }
              });
            },
          });

          // Outline marquee track reacting cleanly to Lenis velocity (paused offscreen, zero global triggers)
          let cleanOutline = null;
          if (track) {
            let singleWidth = track.scrollWidth / 2 || 900;
            let wrapX = gsap.utils.wrap(-singleWidth, 0);
            let offset = 0;
            let mult = 1;
            let isOutlineVisible = false;
            const setTrackX = gsap.quickSetter(track, 'x', 'px');

            const tick = () => {
              if (!isOutlineVisible) return;
              const dt = gsap.ticker.deltaRatio() / 60;
              const lenis = getLenisInstance();
              const v = lenis ? lenis.velocity : 0;
              const targetMult =
                Math.abs(v) > 0.25 ? (v >= 0 ? 1 : -1) + gsap.utils.clamp(-3.5, 3.5, v * 0.22) : 1;
              mult += (targetMult - mult) * 0.12;
              offset -= 32 * mult * dt;
              setTrackX(wrapX(offset));
            };
            gsap.ticker.add(tick);

            let visObs = null;
            if (typeof IntersectionObserver !== 'undefined') {
              visObs = new IntersectionObserver(
                (entries) => {
                  isOutlineVisible = Boolean(entries[0]?.isIntersecting);
                },
                { rootMargin: '200px 0px' }
              );
              visObs.observe(track.parentElement || track);
            } else {
              isOutlineVisible = true;
            }

            const onResize = () => {
              const next = track.scrollWidth / 2;
              if (next > 0) {
                singleWidth = next;
                wrapX = gsap.utils.wrap(-singleWidth, 0);
              }
            };
            window.addEventListener('resize', onResize);

            cleanOutline = () => {
              visObs?.disconnect();
              gsap.ticker.remove(tick);
              window.removeEventListener('resize', onResize);
              gsap.set(track, { clearProps: 'transform' });
            };
          }

          // Desktop interactive hovers
          const hoverCleanups = [];
          if (desktop && groupCards.length) {
            groupCards.forEach((card) => {
              const onCardEnter = () => {
                groupCards.forEach((other) => {
                  gsap.to(other, {
                    scale: other === card ? 1 : MOTION.skills.cardDimScale,
                    opacity: other === card ? 1 : 0.72,
                    duration: 0.3,
                    ease: MOTION.ease.out,
                    overwrite: 'auto',
                  });
                });
              };
              const onCardLeave = () => {
                gsap.to(groupCards, { scale: 1, opacity: 1, duration: 0.32, ease: MOTION.ease.out, overwrite: 'auto' });
              };
              card.addEventListener('mouseenter', onCardEnter);
              card.addEventListener('mouseleave', onCardLeave);
              hoverCleanups.push(() => {
                card.removeEventListener('mouseenter', onCardEnter);
                card.removeEventListener('mouseleave', onCardLeave);
              });

              const pills = Array.from(card.querySelectorAll('.sc-group-pill'));
              pills.forEach((pill) => {
                const onPillEnter = () => {
                  pills.forEach((sib) => {
                    gsap.to(sib, {
                      y: sib === pill ? MOTION.skills.hoverY : 0,
                      scale: sib === pill ? MOTION.skills.hoverScale : 1,
                      opacity: sib === pill ? 1 : MOTION.skills.siblingDim,
                      duration: 0.24,
                      ease: MOTION.ease.out,
                      overwrite: 'auto',
                    });
                  });
                };
                const onPillLeave = () => {
                  gsap.to(pills, { y: 0, scale: 1, opacity: 1, duration: 0.26, ease: MOTION.ease.out, overwrite: 'auto' });
                };
                pill.addEventListener('mouseenter', onPillEnter);
                pill.addEventListener('mouseleave', onPillLeave);
                hoverCleanups.push(() => {
                  pill.removeEventListener('mouseenter', onPillEnter);
                  pill.removeEventListener('mouseleave', onPillLeave);
                });
              });
            });
          }

          return () => {
            splitMain.revert();
            batchTrig.forEach((t) => t.kill());
            cleanOutline?.();
            hoverCleanups.forEach((fn) => fn());
            gsap.set('.sc-group-card, .sc-group-pill', { clearProps: 'transform,opacity' });
          };
        }
      );
    },
    { scope: sectionRef }
  );
}
