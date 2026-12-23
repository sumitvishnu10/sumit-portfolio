import {
  gsap,
  useGSAP,
  MOTION,
  getQuery,
} from '../../config/motion';

/**
 * Step 5 — Hall of Fame 3-column grid:
 * - Desktop (>=1024, fine pointer): Pinned for ~150vh; columns 1 & 3 scrub yPercent -18,
 *   column 2 scrubs yPercent +18 (scrub: 1). Cards enter with y: 80, opacity: 0 stagger.
 * - Hover (desktop): card lifts y -8, border turns accent lime, siblings dim to 0.55 opacity.
 * - Mobile (<1024 / touch): no pin, clean horizontal scroll-snap carousel.
 */
export function useHallOfFameScroll({ sectionRef }) {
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
          const hcfg = MOTION.hallOfFame;

          if (reduced) {
            gsap.from('.hof-card', {
              opacity: 0,
              duration: MOTION.duration.reducedFade,
              ease: MOTION.ease.gentle,
              clearProps: 'opacity',
              scrollTrigger: { trigger: root, start: 'top 85%', once: true },
            });
            return undefined;
          }

          if (!desktop) {
            const mobileCards = Array.from(root.querySelectorAll('.hof-mobile-carousel .hof-card'));
            if (mobileCards.length) {
              gsap.from(mobileCards, {
                y: 28,
                opacity: 0,
                duration: 0.65,
                stagger: 0.06,
                ease: MOTION.ease.out,
                clearProps: 'transform,opacity',
                scrollTrigger: { trigger: root, start: 'top 86%', once: true },
              });
            }
            return undefined;
          }

          const desktopCards = Array.from(root.querySelectorAll('.hof-desktop-grid .hof-card'));
          const col1 = root.querySelector('.hof-col--1');
          const col2 = root.querySelector('.hof-col--2');
          const col3 = root.querySelector('.hof-col--3');

          // Entrance stagger (y: 80, opacity: 0)
          if (desktopCards.length) {
            gsap.from(desktopCards, {
              y: hcfg.entryY,
              opacity: 0,
              duration: MOTION.duration.base,
              stagger: { amount: 0.45, from: 'start' },
              ease: MOTION.ease.out,
              clearProps: 'y,opacity',
              scrollTrigger: { trigger: root, start: 'top 80%', once: true },
            });
          }

          // Pinned ~150vh with opposing vertical columns (cols 1 & 3 -> -18%, col 2 -> +18%)
          const pinTl = gsap.timeline({
            scrollTrigger: {
              id: 'projects-pin',
              trigger: root,
              start: 'top top',
              end: () => `+=${Math.round((window.innerHeight || 720) * hcfg.pinViewportMult)}`,
              pin: true,
              pinSpacing: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          if (col1) {
            pinTl.fromTo(
              col1,
              { yPercent: 6 },
              { yPercent: -hcfg.colShiftPercent, ease: 'none', duration: 1 },
              0
            );
          }
          if (col2) {
            pinTl.fromTo(
              col2,
              { yPercent: -8 },
              { yPercent: hcfg.colShiftPercent, ease: 'none', duration: 1 },
              0
            );
          }
          if (col3) {
            pinTl.fromTo(
              col3,
              { yPercent: 6 },
              { yPercent: -hcfg.colShiftPercent, ease: 'none', duration: 1 },
              0
            );
          }

          // Hover lift (y -8) + sibling dim (0.55)
          const cleanups = [];
          desktopCards.forEach((card) => {
            const onEnter = () => {
              desktopCards.forEach((other) => {
                gsap.to(other, {
                  y: other === card ? hcfg.hoverY : 0,
                  opacity: other === card ? 1 : hcfg.hoverDimOpacity,
                  duration: 0.3,
                  ease: MOTION.ease.out,
                  overwrite: 'auto',
                });
              });
            };
            const onLeave = () => {
              gsap.to(desktopCards, {
                y: 0,
                opacity: 1,
                duration: 0.32,
                ease: MOTION.ease.out,
                overwrite: 'auto',
              });
            };
            card.addEventListener('mouseenter', onEnter);
            card.addEventListener('mouseleave', onLeave);
            cleanups.push(() => {
              card.removeEventListener('mouseenter', onEnter);
              card.removeEventListener('mouseleave', onLeave);
            });
          });

          return () => {
            cleanups.forEach((fn) => fn());
            pinTl.scrollTrigger?.kill();
            pinTl.kill();
            gsap.set([col1, col2, col3, ...desktopCards].filter(Boolean), {
              clearProps: 'transform,opacity',
            });
          };
        }
      );
    },
    { scope: sectionRef }
  );
}
