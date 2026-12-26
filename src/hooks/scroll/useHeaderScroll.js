import {
  gsap,
  useGSAP,
  ScrollTrigger,
  MOTION,
  shouldReduceMotion,
} from '../../config/motion';
import { isHeroPanelActive, isHeaderHeroDark } from '../../config/heroSnap';

/**
 * Header scroll behavior:
 * - Intro entrance after preloader clears.
 * - Hides on scroll down, reveals on scroll up.
 * - Gains solid background state (.is-scrolled) past 40px.
 */
export function useHeaderScroll({
  rootRef,
  headerRef,
  hasPlayedIntroRef,
  preloaderDone,
  menuOpen,
  onScrolledChange,
}) {
  // Initial entrance
  useGSAP(
    () => {
      if (!preloaderDone || hasPlayedIntroRef.current || !headerRef.current) return;
      hasPlayedIntroRef.current = true;

      const mm = gsap.matchMedia();
      mm.add(MOTION.queries.allowMotion, () => {
        gsap
          .timeline()
          .from(headerRef.current, {
            yPercent: -105,
            duration: MOTION.duration.base,
            ease: MOTION.ease.expo,
            clearProps: 'transform',
          })
          .from(
            headerRef.current.querySelectorAll('.header-stagger'),
            {
              opacity: 0,
              y: -12,
              duration: 0.65,
              stagger: 0.08,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.45'
          );
      });
    },
    { scope: rootRef, dependencies: [preloaderDone] }
  );

  // Direction-based hide/show & 40px solid background threshold
  useGSAP(
    () => {
      const header = headerRef.current;
      if (!header) return undefined;

      let hidden = false;
      const reduced = shouldReduceMotion();

      const trig = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          const y = window.scrollY;
          const isPast = y > MOTION.distances.headerHideThreshold;
          onScrolledChange(isPast);

          if (reduced || menuOpen || isHeroPanelActive() || isHeaderHeroDark()) {
            if (hidden) {
              hidden = false;
              gsap.set(header, { yPercent: 0 });
            }
            return;
          }

          if (!isPast || header.contains(document.activeElement)) {
            if (hidden) {
              hidden = false;
              gsap.to(header, { yPercent: 0, duration: MOTION.duration.fast, ease: MOTION.ease.out, overwrite: 'auto' });
            }
            return;
          }

          if (self.direction === 1 && !hidden && y > 100) {
            hidden = true;
            gsap.to(header, { yPercent: -110, duration: MOTION.duration.fast, ease: MOTION.ease.out, overwrite: 'auto' });
          } else if (self.direction === -1 && hidden) {
            hidden = false;
            gsap.to(header, { yPercent: 0, duration: MOTION.duration.fast, ease: MOTION.ease.out, overwrite: 'auto' });
          }
        },
      });

      return () => {
        trig.kill();
      };
    },
    { scope: rootRef, dependencies: [menuOpen] }
  );
}
