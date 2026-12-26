import {
  gsap,
  useGSAP,
  ScrollTrigger,
  SplitText,
  MOTION,
  getQuery,
} from '../../config/motion';

/**
 * Step 3 — Scattered Captioned Cards & Sticky Bio + Education & Certifications:
 * - Quote & bio SplitText lines reveal + bio term underlines.
 * - Each scattered card gets independent yPercent parallax speed (0.6..1.4) +
 *   clipPath inset(100% 0 0 0) -> inset(0) with inner scale 1.2 -> 1, followed by caption fade-up.
 * - Center-viewport card scales to 1.04 while siblings dim to 0.7 (desktop).
 */
export function useAboutScroll(wrapRef) {
  useGSAP(
    () => {
      const root = wrapRef.current;
      const storyEl = root?.querySelector('#about-story');
      if (!root || !storyEl) return undefined;

      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: getQuery('desktop'),
          mobile: getQuery('mobile'),
          reduced: getQuery('reduced'),
        },
        (ctx) => {
          const { desktop, reduced } = ctx.conditions;
          const sCfg = MOTION.scatter;

          if (reduced) {
            gsap.from('.mfs-pullquote, .mfs-bio, .mfs-scatter-card', {
              opacity: 0,
              duration: MOTION.duration.reducedFade,
              ease: MOTION.ease.gentle,
              clearProps: 'opacity',
              scrollTrigger: { trigger: storyEl, start: 'top 85%', once: true },
            });
            return undefined;
          }

          const splitQuote = new SplitText('.mfs-pullquote', { type: 'lines' });
          let quoteReverted = false;
          gsap.from(splitQuote.lines, {
            y: 26,
            opacity: 0,
            duration: 0.65,
            stagger: MOTION.stagger.lines,
            ease: MOTION.ease.expo,
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: storyEl, start: 'top 96%', once: true },
            onComplete: () => {
              if (!quoteReverted) {
                quoteReverted = true;
                splitQuote.revert();
              }
            },
          });

          const splitBio = new SplitText('.mfs-bio', { type: 'lines', mask: 'lines' });
          let bioReverted = false;
          const bioTerms = Array.from(storyEl.querySelectorAll('.mfs-bio-term'));
          gsap.set(bioTerms, { '--term-underline': 0 });

          gsap
            .timeline({
              scrollTrigger: { trigger: storyEl, start: 'top 96%', once: true },
            })
            .from(splitBio.lines, {
              yPercent: 110,
              opacity: 0,
              duration: 0.65,
              stagger: MOTION.stagger.lines,
              ease: MOTION.ease.expo,
              clearProps: 'transform,opacity',
              onComplete: () => {
                if (!bioReverted) {
                  bioReverted = true;
                  splitBio.revert();
                }
              },
            })
            .to(
              bioTerms,
              {
                '--term-underline': 1,
                duration: 0.45,
                stagger: 0.06,
                ease: MOTION.ease.out,
              },
              '-=0.35'
            );

          const mfsBadgePulse = gsap.fromTo(
            '.mfs-badge .hero-badge-pulse',
            { scale: 1, opacity: 1 },
            {
              scale: MOTION.badge.pulseScale,
              opacity: 0,
              duration: MOTION.badge.pulseDuration,
              repeat: -1,
              ease: 'power1.out',
              paused: true,
            }
          );

          const mfsBadgeEl = storyEl.querySelector('.mfs-badge');
          let badgeObserver = null;
          if (mfsBadgeEl && typeof IntersectionObserver !== 'undefined') {
            badgeObserver = new IntersectionObserver(
              (entries) => {
                if (entries[0]?.isIntersecting) mfsBadgePulse.play();
                else mfsBadgePulse.pause();
              },
              { rootMargin: '120px 0px' }
            );
            badgeObserver.observe(mfsBadgeEl);
          } else {
            mfsBadgePulse.play();
          }

          const cards = Array.from(storyEl.querySelectorAll('.mfs-scatter-card'));
          const parallaxTweens = [];
          const centerTriggers = [];

          cards.forEach((card, idx) => {
            const mediaWrap = card.querySelector('.mfs-scatter-media-wrap');
            const mediaBox = card.querySelector('.media-slot-box');
            const caption = card.querySelector('.mfs-scatter-caption');
            const rot = parseFloat(card.style.getPropertyValue('--card-rot')) || (idx % 2 === 0 ? -2.2 : 2.2);

            if (desktop) {
              gsap.set(card, { rotation: rot });
            }

            // Clip-path inset(100% 0 0 0) -> inset(0), inner scale 1.2 -> 1, caption fade-up
            const revealTl = gsap.timeline({
              scrollTrigger: {
                trigger: card,
                start: desktop ? 'top 98%' : 'top 95%',
                once: true,
              },
            });

            if (mediaWrap) {
              revealTl.fromTo(
                mediaWrap,
                { clipPath: 'inset(36% 0% 0% 0%)', opacity: 0.75 },
                {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  opacity: 1,
                  duration: MOTION.duration.base,
                  ease: MOTION.ease.expo,
                  clearProps: 'clipPath,opacity',
                },
                0
              );
            }

            if (mediaBox) {
              revealTl.fromTo(
                mediaBox,
                { scale: 1.2 },
                {
                  scale: 1,
                  duration: MOTION.duration.slow,
                  ease: MOTION.ease.expo,
                  clearProps: 'transform',
                },
                0
              );
            }

            if (caption) {
              revealTl.from(
                caption,
                {
                  y: 16,
                  opacity: 0,
                  duration: 0.5,
                  ease: MOTION.ease.out,
                  clearProps: 'transform,opacity',
                },
                '-=0.55'
              );
            }

            // Desktop independent yPercent parallax (0.6..1.4) + center scale 1.04 / sibling 0.7
            if (desktop) {
              const speed = parseFloat(card.dataset.speed) || 1;
              const delta = (1 - speed) * 18; // subtle parallax speed without colliding cards/captions
              if (Math.abs(delta) > 0.5) {
                parallaxTweens.push(
                  gsap.fromTo(
                    card,
                    { yPercent: -delta },
                    {
                      yPercent: delta,
                      ease: MOTION.ease.scrub,
                      scrollTrigger: {
                        trigger: card,
                        start: 'top bottom',
                        end: 'bottom top',
                        scrub: true,
                      },
                    }
                  )
                );
              }

              centerTriggers.push(
                ScrollTrigger.create({
                  trigger: card,
                  start: 'top 62%',
                  end: 'bottom 38%',
                  onEnter: () => {
                    cards.forEach((other) => {
                      gsap.to(other, {
                        scale: other === card ? sCfg.centerScale : 1,
                        opacity: other === card ? 1 : sCfg.dimOpacity,
                        duration: 0.35,
                        ease: MOTION.ease.out,
                        overwrite: 'auto',
                      });
                    });
                  },
                  onEnterBack: () => {
                    cards.forEach((other) => {
                      gsap.to(other, {
                        scale: other === card ? sCfg.centerScale : 1,
                        opacity: other === card ? 1 : sCfg.dimOpacity,
                        duration: 0.35,
                        ease: MOTION.ease.out,
                        overwrite: 'auto',
                      });
                    });
                  },
                  onLeave: () => {
                    if (idx === cards.length - 1) {
                      gsap.to(cards, { scale: 1, opacity: 1, duration: 0.35, overwrite: 'auto' });
                    }
                  },
                  onLeaveBack: () => {
                    if (idx === 0) {
                      gsap.to(cards, { scale: 1, opacity: 1, duration: 0.35, overwrite: 'auto' });
                    }
                  },
                })
              );
            }
          });

          return () => {
            badgeObserver?.disconnect();
            mfsBadgePulse.kill();
            parallaxTweens.forEach((t) => t?.kill());
            centerTriggers.forEach((t) => t.kill());
            if (!quoteReverted) splitQuote.revert();
            if (!bioReverted) splitBio.revert();
            gsap.set(cards, { clearProps: 'transform,opacity' });
          };
        }
      );
    },
    { scope: wrapRef }
  );
}

/**
 * Education & Certifications scroll effects (Step 7 certifications band inside Skills):
 * - Clip-path reveal with inner scale 1.15 -> 1 and Education dates character reveal.
 */
export function useCertsScroll(sectionRef) {
  useGSAP(
    () => {
      const root = sectionRef.current;
      const certsBand = root?.querySelector('#certifications');
      if (!root || !certsBand) return undefined;

      const mm = gsap.matchMedia();

      mm.add(
        {
          allow: getQuery('allowMotion'),
          reduced: getQuery('reduced'),
        },
        (ctx) => {
          const { reduced } = ctx.conditions;

          if (reduced) {
            gsap.from('.sc-cert-card', {
              opacity: 0,
              duration: MOTION.duration.reducedFade,
              ease: MOTION.ease.gentle,
              clearProps: 'opacity',
              scrollTrigger: { trigger: certsBand, start: 'top 85%', once: true },
            });
            return undefined;
          }

          const certCards = Array.from(certsBand.querySelectorAll('.sc-cert-card'));
          const eduDates = certsBand.querySelectorAll('.sc-edu-dates');
          const splitEduDates = eduDates.length ? new SplitText(eduDates, { type: 'chars' }) : null;

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: certsBand,
              start: 'top 84%',
              once: true,
            },
          });

          certCards.forEach((card, idx) => {
            const inner = card.querySelector('.sc-cert-card-inner');
            tl.fromTo(
              card,
              { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.4 },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                opacity: 1,
                duration: MOTION.duration.slow,
                ease: MOTION.ease.expo,
                clearProps: 'clipPath,opacity',
              },
              idx * 0.1
            );

            if (inner) {
              tl.fromTo(
                inner,
                { scale: 1.15 },
                {
                  scale: 1,
                  duration: MOTION.duration.slow,
                  ease: MOTION.ease.expo,
                  clearProps: 'transform',
                },
                idx * 0.1
              );
            }
          });

          if (splitEduDates?.chars?.length) {
            tl.from(
              splitEduDates.chars,
              {
                opacity: 0,
                yPercent: 45,
                duration: 0.35,
                stagger: MOTION.education.dateStagger,
                ease: MOTION.ease.out,
                clearProps: 'transform,opacity',
              },
              0.35
            );
          }

          return () => {
            splitEduDates?.revert();
            gsap.set(certCards, { clearProps: 'clipPath,opacity,transform' });
          };
        }
      );
    },
    { scope: sectionRef }
  );
}
