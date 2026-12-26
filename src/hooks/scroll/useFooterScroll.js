import {
  gsap,
  useGSAP,
  SplitText,
  MOTION,
  getQuery,
  getLenisInstance,
} from '../../config/motion';
import { usePanelReveal } from './usePanelReveal';

/**
 * Step 9 — Contact & Footer scroll effects:
 * - 6px viewport accent frame draws/fades in as footer enters.
 * - Contact heading characters + contact links stagger in.
 * - Balanced closing line chars slide up (accent words in lime serif italic) + slow parallax.
 * - Orbit seal spins faster with Lenis / scroll velocity.
 */
export function useFooterScroll(footerRef, orbitRef, frameRef) {
  usePanelReveal(footerRef, { skipLeave: true });

  useGSAP(
    () => {
      const root = footerRef.current;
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
          const frameEl = frameRef?.current;

          if (reduced) {
            gsap.from('.footer-col, .footer-closing-line, .footer-center-slot', {
              opacity: 0,
              duration: MOTION.duration.reducedFade,
              ease: MOTION.ease.gentle,
              clearProps: 'opacity',
              scrollTrigger: { trigger: root, start: 'top 85%', once: true },
            });
            return undefined;
          }

          const frameTween = null;
          void frameEl;

          gsap.from('.footer-col', {
            y: 26,
            opacity: 0,
            duration: MOTION.duration.base,
            stagger: MOTION.stagger.items,
            ease: MOTION.ease.out,
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: '.footer-top-grid', start: 'top 86%', once: true },
          });

          const contactTitle = root.querySelector('.footer-contact-heading');
          const splitContactTitle = contactTitle ? new SplitText(contactTitle, { type: 'chars' }) : null;
          if (splitContactTitle?.chars?.length) {
            gsap.from(splitContactTitle.chars, {
              yPercent: 105,
              opacity: 0,
              duration: MOTION.duration.base,
              stagger: 0.02,
              ease: MOTION.ease.expo,
              clearProps: 'transform,opacity',
              scrollTrigger: { trigger: '.footer-col--cta', start: 'top 88%', once: true },
            });
          }

          gsap.from('.footer-email-link, .footer-phone-link, .footer-cta-actions', {
            y: 18,
            opacity: 0,
            duration: 0.65,
            stagger: 0.08,
            ease: MOTION.ease.out,
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: '.footer-col--cta', start: 'top 88%', once: true },
          });

          gsap.from('.footer-center-slot .media-slot-box', {
            clipPath: 'inset(100% 0% 0% 0%)',
            scale: 1.12,
            duration: MOTION.duration.slow,
            ease: MOTION.ease.expo,
            clearProps: 'clipPath,transform',
            scrollTrigger: { trigger: '.footer-center-slot', start: 'top 88%', once: true },
          });

          const splitClosing = new SplitText('.footer-closing-line', { type: 'lines,chars', mask: 'lines' });
          let closingReverted = false;
          gsap.from(splitClosing.chars, {
            yPercent: 115,
            opacity: 0,
            duration: MOTION.duration.base,
            stagger: 0.015,
            ease: MOTION.ease.expo,
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: '.footer-closing-line', start: 'top 95%', once: true },
            onComplete: () => {
              if (!closingReverted) {
                closingReverted = true;
                splitClosing.revert();
              }
            },
          });

          let parallaxTween = null;
          if (desktop) {
            parallaxTween = gsap.fromTo(
              '.footer-closing-wrap',
              { yPercent: MOTION.footer.parallaxYPercent },
              {
                yPercent: -MOTION.footer.parallaxYPercent,
                ease: MOTION.ease.scrub,
                scrollTrigger: {
                  trigger: root,
                  start: 'top bottom',
                  end: 'bottom bottom',
                  scrub: true,
                },
              }
            );
          }

          let orbitClean = null;
          if (orbitRef.current) {
            let orbitVisible = false;
            let spinRate = 1;
            const spinTween = gsap.to(orbitRef.current, {
              rotation: 360,
              duration: 18,
              repeat: -1,
              ease: 'none',
              paused: true,
            });
            const syncOrbitVel = () => {
              if (!orbitVisible) return;
              const vel = Math.abs(getLenisInstance()?.velocity || 0) * 60;
              const target = vel > 40 ? gsap.utils.clamp(1, 6, 1 + vel / 450) : 1;
              spinRate += (target - spinRate) * 0.14;
              spinTween.timeScale(spinRate);
            };
            gsap.ticker.add(syncOrbitVel);

            let visObs = null;
            if (typeof IntersectionObserver !== 'undefined') {
              visObs = new IntersectionObserver(
                (entries) => {
                  orbitVisible = Boolean(entries[0]?.isIntersecting);
                  if (orbitVisible) spinTween.play();
                  else spinTween.pause();
                },
                { rootMargin: '250px 0px' }
              );
              visObs.observe(root);
            } else {
              orbitVisible = true;
              spinTween.play();
            }

            orbitClean = () => {
              visObs?.disconnect();
              gsap.ticker.remove(syncOrbitVel);
              spinTween.kill();
            };
          }

          return () => {
            frameTween?.scrollTrigger?.kill();
            frameTween?.kill();
            parallaxTween?.kill();
            orbitClean?.();
            if (!closingReverted) {
              closingReverted = true;
              splitClosing.revert();
            }
            splitContactTitle?.revert();
            if (frameEl) gsap.set(frameEl, { clearProps: 'opacity,clipPath' });
          };
        }
      );
    },
    { scope: footerRef }
  );
}
