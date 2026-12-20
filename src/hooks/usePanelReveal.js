import { gsap, useGSAP, SplitText, MOTION } from '../config/motion';

export function usePanelReveal(panelRef, options = {}) {
  const { parallax = true, triggerOnLoad = false } = options;

  useGSAP(
    () => {
      const el = panelRef.current;
      if (!el) return;

      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const heading = el.querySelector('.panel-heading');
        const fades = el.querySelectorAll('.panel-fade');
        const medias = el.querySelectorAll('.panel-media');
        const bg = el.querySelector('.panel-bg');

        const split = heading ? new SplitText(heading, { type: 'lines,words', mask: 'lines' }) : null;

        const tl = gsap.timeline(
          triggerOnLoad
            ? {}
            : {
                scrollTrigger: {
                  trigger: el,
                  start: 'top 74%',
                  end: 'bottom 20%',
                  toggleActions: 'play none none reverse',
                },
              }
        );

        if (split?.words?.length) {
          tl.from(split.words, {
            yPercent: 110,
            opacity: 0,
            duration: MOTION.duration.base,
            stagger: MOTION.stagger.words,
            ease: MOTION.ease.out,
            clearProps: 'transform,opacity',
          });
        }

        if (fades.length) {
          tl.from(
            fades,
            {
              y: 22,
              opacity: 0,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.items,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            split ? '-=0.4' : 0
          );
        }

        if (medias.length) {
          tl.from(
            medias,
            {
              clipPath: 'inset(0 0 100% 0)',
              scale: 1.06,
              duration: MOTION.duration.slow,
              ease: MOTION.ease.inOut,
              clearProps: 'transform,clipPath',
            },
            '-=0.55'
          );
        }

        if (parallax && bg && window.matchMedia(MOTION.queries.desktopSnap).matches) {
          gsap.fromTo(
            bg,
            { yPercent: -6 },
            {
              yPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: el,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }

        return () => {
          if (split) split.revert();
        };
      });
    },
    { scope: panelRef }
  );
}
