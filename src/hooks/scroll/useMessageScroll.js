import {
  gsap,
  useGSAP,
  SplitText,
  MOTION,
  getQuery,
} from '../../config/motion';

/**
 * Message From Sumit (Panel 1):
 * - Statement words scrub opacity 0.15 -> 1; accent words draw underlines as they light up.
 * - Four project cards rise with scrub (y 120 -> 0, rotate +/-4deg -> 0, stagger 0.1).
 * - Giant 01-04 numbers parallax at 0.6x speed.
 */
export function useMessageScroll(wrapRef) {
  useGSAP(
    () => {
      const root = wrapRef.current;
      const introPanel = root?.querySelector('#about');
      if (!root || !introPanel) return undefined;

      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: getQuery('desktop'),
          mobile: getQuery('mobile'),
          reduced: getQuery('reduced'),
        },
        (ctx) => {
          const { desktop, reduced } = ctx.conditions;
          const mcfg = MOTION.message;

          if (reduced) {
            gsap.from('.mfs-statement, .mfs-row-one-card', {
              opacity: 0,
              duration: MOTION.duration.reducedFade,
              ease: MOTION.ease.gentle,
              clearProps: 'opacity',
              scrollTrigger: { trigger: introPanel, start: 'top 85%', once: true },
            });
            return undefined;
          }

          const splitStatement = new SplitText('.mfs-statement', { type: 'words' });
          const accentWords = Array.from(introPanel.querySelectorAll('.accent-word'));
          gsap.set(accentWords, { '--underline-scale': 0 });

          let underlinesDrawn = false;
          const wordsTween = gsap.fromTo(
            splitStatement.words,
            { opacity: mcfg.statementOpacityFrom },
            {
              opacity: 1,
              stagger: 0.04,
              ease: MOTION.ease.scrub,
              scrollTrigger: {
                trigger: '.mfs-statement',
                start: 'top 84%',
                end: 'top 38%',
                scrub: true,
                onUpdate: (self) => {
                  if (self.progress >= 0.48 && !underlinesDrawn) {
                    underlinesDrawn = true;
                    gsap.to(accentWords, {
                      '--underline-scale': 1,
                      duration: 0.55,
                      stagger: 0.08,
                      ease: MOTION.ease.expo,
                      overwrite: 'auto',
                    });
                  } else if (self.progress < 0.35 && underlinesDrawn) {
                    underlinesDrawn = false;
                    gsap.to(accentWords, {
                      '--underline-scale': 0,
                      duration: 0.25,
                      ease: MOTION.ease.out,
                      overwrite: 'auto',
                    });
                  }
                },
              },
            }
          );

          const cards = Array.from(introPanel.querySelectorAll('.mfs-row-one-card'));
          const cardGrid = introPanel.querySelector('.mfs-row-one-grid');
          const numbers = Array.from(introPanel.querySelectorAll('.mfs-row-one-card .media-slot-watermark'));

          let cardsTween = null;
          let numTween = null;

          if (cards.length && cardGrid) {
            cardsTween = gsap.fromTo(
              cards,
              {
                y: desktop ? mcfg.cardScrubY : 48,
                rotation: (idx) => (desktop ? (idx % 2 === 0 ? -mcfg.cardScrubRotate : mcfg.cardScrubRotate) : 0),
                opacity: 0.2,
              },
              {
                y: 0,
                rotation: 0,
                opacity: 1,
                stagger: mcfg.cardScrubStagger,
                ease: MOTION.ease.scrub,
                scrollTrigger: {
                  trigger: cardGrid,
                  start: 'top 92%',
                  end: 'top 46%',
                  scrub: true,
                },
              }
            );
          }

          if (desktop && numbers.length && cardGrid) {
            numTween = gsap.fromTo(
              numbers,
              { yPercent: -mcfg.numberParallaxYPercent },
              {
                yPercent: mcfg.numberParallaxYPercent,
                ease: MOTION.ease.scrub,
                scrollTrigger: {
                  trigger: cardGrid,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: true,
                },
              }
            );
          }

          return () => {
            wordsTween.kill();
            cardsTween?.kill();
            numTween?.kill();
            splitStatement.revert();
            gsap.set(cards, { clearProps: 'transform,opacity' });
            gsap.set(numbers, { clearProps: 'transform' });
          };
        }
      );
    },
    { scope: wrapRef }
  );
}
