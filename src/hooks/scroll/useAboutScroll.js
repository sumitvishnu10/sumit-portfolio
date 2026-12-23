import {
  gsap,
  useGSAP,
  SplitText,
  MOTION,
  getQuery,
} from '../../config/motion';

/**
 * About Story + Education & Certifications scroll effects:
 * - Story pull-quote & bio SplitText lines mask reveal + key terms underline draw.
 * - Row two (Freelance / Intern / Cert) cards slide horizontally with scrub (xPercent 0 -> -20)
 *   and alternating small Y offsets while #about-story is in view.
 * - Education & Certifications cards: clip-path reveal with inner scale 1.15 -> 1;
 *   CGPA count-up 0 -> 7.27 once.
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

          if (reduced) {
            gsap.from('.mfs-pullquote, .mfs-bio, .mfs-row-two-card', {
              opacity: 0,
              duration: MOTION.duration.reducedFade,
              ease: MOTION.ease.gentle,
              clearProps: 'opacity',
              scrollTrigger: { trigger: storyEl, start: 'top 85%', once: true },
            });
            return undefined;
          }

          const splitQuote = new SplitText('.mfs-pullquote', { type: 'lines', mask: 'lines' });
          gsap.from(splitQuote.lines, {
            yPercent: 110,
            duration: MOTION.duration.base,
            stagger: MOTION.stagger.lines,
            ease: MOTION.ease.expo,
            clearProps: 'transform',
            scrollTrigger: { trigger: storyEl, start: 'top 82%', once: true },
          });

          const splitBio = new SplitText('.mfs-bio', { type: 'lines', mask: 'lines' });
          const bioTerms = Array.from(storyEl.querySelectorAll('.mfs-bio-term'));
          gsap.set(bioTerms, { '--term-underline': 0 });

          gsap
            .timeline({
              scrollTrigger: { trigger: '.mfs-bio', start: 'top 85%', once: true },
            })
            .from(splitBio.lines, {
              yPercent: 110,
              opacity: 0,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.lines,
              ease: MOTION.ease.expo,
              clearProps: 'transform,opacity',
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

          gsap.fromTo(
            '.mfs-badge .hero-badge-pulse',
            { scale: 1, opacity: 1 },
            {
              scale: MOTION.badge.pulseScale,
              opacity: 0,
              duration: MOTION.badge.pulseDuration,
              repeat: -1,
              ease: 'power1.out',
            }
          );

          const rowTwo = storyEl.querySelector('.mfs-row-two');
          const rowCards = Array.from(storyEl.querySelectorAll('.mfs-row-two-card'));
          let rowScrubTween = null;

          if (desktop && rowTwo && rowCards.length) {
            rowCards.forEach((card, idx) => {
              gsap.set(card, { y: idx % 2 === 0 ? -MOTION.message.rowTwoAltY : MOTION.message.rowTwoAltY });
            });
            rowScrubTween = gsap.fromTo(
              rowTwo,
              { xPercent: 0 },
              {
                xPercent: MOTION.message.rowTwoXPercentEnd,
                ease: MOTION.ease.scrub,
                scrollTrigger: {
                  trigger: storyEl,
                  start: 'top 80%',
                  end: 'bottom 20%',
                  scrub: true,
                },
              }
            );
          } else if (rowCards.length) {
            gsap.from(rowCards, {
              y: 26,
              opacity: 0,
              duration: MOTION.duration.base,
              stagger: 0.08,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
              scrollTrigger: { trigger: '.mfs-row-two', start: 'top 88%', once: true },
            });
          }

          return () => {
            rowScrubTween?.kill();
            splitQuote.revert();
            splitBio.revert();
            gsap.set([rowTwo, ...rowCards].filter(Boolean), { clearProps: 'transform,opacity' });
          };
        }
      );
    },
    { scope: wrapRef }
  );
}

/**
 * Education & Certifications card clip-path reveals (inset 100% -> 0)
 * with inner scale 1.15 -> 1 and 0 -> 7.27 CGPA count-up once.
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
          desktop: getQuery('desktop'),
          mobile: getQuery('mobile'),
          reduced: getQuery('reduced'),
        },
        (ctx) => {
          const { reduced } = ctx.conditions;
          const cards = Array.from(certsBand.querySelectorAll('.sc-cert-card'));

          if (reduced) {
            gsap.from(cards, {
              opacity: 0,
              duration: MOTION.duration.reducedFade,
              ease: MOTION.ease.gentle,
              clearProps: 'opacity',
              scrollTrigger: { trigger: certsBand, start: 'top 85%', once: true },
            });
            return undefined;
          }

          const eduDates = certsBand.querySelectorAll('.sc-edu-dates');
          const splitDates = eduDates.length ? new SplitText(eduDates, { type: 'chars' }) : null;

          cards.forEach((card, idx) => {
            const inner = card.querySelector('.sc-cert-card-inner');
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: certsBand,
                start: 'top 84%',
                once: true,
              },
            });

            tl.fromTo(
              card,
              { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.4 },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                opacity: 1,
                duration: MOTION.duration.slow,
                delay: idx * 0.12,
                ease: MOTION.ease.expo,
                clearProps: 'clipPath,opacity',
              }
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
                idx * 0.12
              );
            }
          });

          if (splitDates?.chars?.length) {
            gsap.from(splitDates.chars, {
              opacity: 0,
              yPercent: 40,
              duration: 0.35,
              stagger: MOTION.education.dateStagger,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
              scrollTrigger: { trigger: certsBand, start: 'top 82%', once: true },
            });
          }

          return () => {
            splitDates?.revert();
          };
        }
      );
    },
    { scope: sectionRef }
  );
}
