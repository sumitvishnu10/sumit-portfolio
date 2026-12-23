import {
  gsap,
  useGSAP,
  ScrollTrigger,
  SplitText,
  MOTION,
  getQuery,
  getLenisInstance,
} from '../../config/motion';

/**
 * Step 9 — Contact & Footer scroll effects:
 * - 6px viewport accent frame draws/fades in as footer enters.
 * - Contact heading characters + contact links stagger in.
 * - Balanced closing line chars slide up (accent words in lime serif italic) + slow parallax.
 * - Orbit seal spins faster with Lenis / scroll velocity.
 */
export function useFooterScroll(footerRef, orbitRef, frameRef) {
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

          let frameTween = null;
          if (frameEl) {
            gsap.set(frameEl, { opacity: 0, clipPath: 'inset(100% 0% 0% 0%)' });
            frameTween = gsap.to(frameEl, {
              opacity: 1,
              clipPath: 'inset(0% 0% 0% 0%)',
              ease: MOTION.ease.scrub,
              scrollTrigger: {
                trigger: root,
                start: 'top 85%',
                end: 'top 25%',
                scrub: true,
              },
            });
          }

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
            const spinTween = gsap.to(orbitRef.current, {
              rotation: 360,
              duration: 18,
              repeat: -1,
              ease: 'none',
            });
            let velReset = null;
            const velTrig = ScrollTrigger.create({
              start: 0,
              end: 'max',
              onUpdate: (self) => {
                const lenisVel = getLenisInstance()?.velocity;
                const vel = Math.abs(lenisVel ? lenisVel * 60 : self.getVelocity());
                if (vel < 40) return;
                gsap.to(spinTween, {
                  timeScale: gsap.utils.clamp(1, 6, 1 + vel / 450),
                  duration: 0.35,
                  overwrite: 'auto',
                });
                clearTimeout(velReset);
                velReset = setTimeout(() => {
                  gsap.to(spinTween, { timeScale: 1, duration: 0.8, ease: MOTION.ease.out });
                }, 240);
              },
            });
            orbitClean = () => {
              clearTimeout(velReset);
              velTrig.kill();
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
