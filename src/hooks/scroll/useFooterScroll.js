import {
  gsap,
  useGSAP,
  ScrollTrigger,
  SplitText,
  MOTION,
  getQuery,
} from '../../config/motion';

/**
 * Contact & Footer scroll effects:
 * - Contact heading characters slide up on enter + email/phone/CTA/social links stagger up.
 * - Center frame clip-path reveal + closing tagline chars slide up and parallax drift.
 * - Orbit seal spins faster with scroll velocity.
 */
export function useFooterScroll(footerRef, orbitRef) {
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

          gsap.from('.footer-col', {
            y: 26,
            opacity: 0,
            duration: MOTION.duration.base,
            stagger: MOTION.stagger.items,
            ease: MOTION.ease.out,
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: '.footer-top-grid', start: 'top 86%', once: true },
          });

          // Contact heading chars slide up + staggered email/phone/CTA links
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
                const vel = Math.abs(self.getVelocity());
                if (vel < 40) return;
                gsap.to(spinTween, { timeScale: gsap.utils.clamp(1, 6, 1 + vel / 450), duration: 0.35, overwrite: 'auto' });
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
            parallaxTween?.kill();
            orbitClean?.();
            if (!closingReverted) {
              closingReverted = true;
              splitClosing.revert();
            }
            splitContactTitle?.revert();
          };
        }
      );
    },
    { scope: footerRef }
  );
}
