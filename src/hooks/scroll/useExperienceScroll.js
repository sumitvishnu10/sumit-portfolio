import {
  gsap,
  useGSAP,
  ScrollTrigger,
  SplitText,
  MOTION,
  getQuery,
} from '../../config/motion';

/**
 * Experience Timeline & Visual Collage scroll effects:
 * - Vertical line draws top-to-bottom with scrub (scaleY 0 -> 1).
 * - Per-entry dot marker scales in & glows when reaching viewport center.
 * - Alternating entry slides (x +/-60 on desktop, y on mobile); active entry 1, others 0.5 opacity.
 * - Desktop hover expands bullets cleanly; collage items stagger in and float subtly.
 */
export function useExperienceScroll(sectionRef, collageSpecs = []) {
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

          if (reduced) {
            gsap.from('.fb-copy, .fb-exp-item, .fb-collage-item', {
              opacity: 0,
              duration: MOTION.duration.reducedFade,
              ease: MOTION.ease.gentle,
              clearProps: 'opacity',
              scrollTrigger: { trigger: root, start: 'top 85%', once: true },
            });
            return undefined;
          }

          gsap.from('.fb-desc, .fb-cta', {
            y: 22,
            opacity: 0,
            duration: MOTION.duration.base,
            stagger: 0.08,
            ease: MOTION.ease.out,
            clearProps: 'transform,opacity',
            scrollTrigger: { trigger: '.fb-copy', start: 'top 80%', once: true },
          });

          gsap.fromTo(
            '.dark-grid-bg',
            { opacity: 0 },
            {
              opacity: 0.2,
              ease: MOTION.ease.scrub,
              scrollTrigger: {
                trigger: root,
                start: 'top 80%',
                end: 'top 25%',
                scrub: true,
              },
            }
          );

          const collageItems = Array.from(root.querySelectorAll('.fb-collage-item'));
          collageItems.forEach((item, idx) => {
            const spec = collageSpecs[idx];
            gsap.fromTo(
              item,
              {
                x: spec?.flyX ?? 0,
                y: spec?.flyY ?? 60,
                rotation: (spec?.rot ?? 0) * 1.8,
                opacity: 0,
              },
              {
                x: 0,
                y: 0,
                rotation: spec?.rot ?? 0,
                opacity: 1,
                duration: MOTION.duration.base,
                delay: idx * 0.07,
                ease: MOTION.ease.out,
                clearProps: 'x,y,opacity',
                scrollTrigger: { trigger: '.fb-collage', start: 'top 82%', once: true },
              }
            );

            if (desktop) {
              gsap.to(item.querySelector('.fb-collage-parallax'), {
                y: idx % 2 === 0 ? -12 : 12,
                duration: spec?.floatDur || 3.8,
                repeat: -1,
                yoyo: true,
                ease: 'sine.inOut',
                delay: idx * 0.2,
              });
            }
          });

          const expList = root.querySelector('.fb-exp-list');
          const railFill = root.querySelector('.fb-exp-rail-fill');
          const expItems = Array.from(root.querySelectorAll('.fb-exp-item'));

          if (expList && railFill) {
            gsap.fromTo(
              railFill,
              { scaleY: 0 },
              {
                scaleY: 1,
                ease: MOTION.ease.scrub,
                scrollTrigger: {
                  trigger: expList,
                  start: 'top 72%',
                  end: 'bottom 58%',
                  scrub: true,
                },
              }
            );
          }

          const splitInstances = [];
          const focusTriggers = [];

          expItems.forEach((item, idx) => {
            const dot = item.querySelector('.fb-exp-dot');
            const heads = item.querySelectorAll('.fb-exp-company, .fb-exp-role');
            const bullets = item.querySelectorAll('.fb-exp-bullets li');
            const chips = item.querySelectorAll('.fb-exp-chip');
            const splitHeads = heads.length ? new SplitText(heads, { type: 'lines', mask: 'lines' }) : null;
            if (splitHeads) splitInstances.push(splitHeads);

            const entryTl = gsap.timeline({
              scrollTrigger: { trigger: item, start: 'top 84%', once: true },
            });

            entryTl.from(item, {
              x: desktop ? (idx % 2 === 0 ? -MOTION.experience.entrySlideX : MOTION.experience.entrySlideX) : 0,
              y: desktop ? 0 : MOTION.experience.entrySlideY,
              opacity: 0,
              duration: MOTION.duration.base,
              ease: MOTION.ease.out,
              clearProps: 'x,y,opacity',
            });

            if (splitHeads?.lines?.length) {
              entryTl.from(
                splitHeads.lines,
                {
                  yPercent: 110,
                  duration: MOTION.duration.base,
                  stagger: 0.05,
                  ease: MOTION.ease.expo,
                  clearProps: 'transform',
                },
                0.08
              );
            }

            if (bullets.length) {
              entryTl.from(
                bullets,
                {
                  y: 14,
                  opacity: 0,
                  duration: 0.55,
                  stagger: MOTION.experience.bulletStagger,
                  ease: MOTION.ease.out,
                  clearProps: 'transform,opacity',
                },
                '-=0.55'
              );
            }

            if (chips.length) {
              entryTl.from(
                chips,
                {
                  scale: 0.8,
                  opacity: 0,
                  duration: 0.4,
                  stagger: MOTION.experience.chipStagger,
                  ease: MOTION.ease.pop,
                  clearProps: 'transform,opacity',
                },
                '-=0.3'
              );
            }

            if (dot) {
              const activate = () => {
                dot.classList.add('is-active');
                gsap.to(dot, { scale: 1.25, duration: 0.35, ease: MOTION.ease.pop, overwrite: 'auto' });
                if (desktop) {
                  expItems.forEach((other) => {
                    gsap.to(other, {
                      opacity: other === item ? 1 : MOTION.experience.inactiveOpacity,
                      duration: 0.35,
                      ease: MOTION.ease.out,
                      overwrite: 'auto',
                    });
                  });
                }
              };
              const deactivate = (isLeaveBack) => {
                dot.classList.remove('is-active');
                gsap.to(dot, { scale: 1, duration: 0.25, overwrite: 'auto' });
                if (desktop && isLeaveBack && idx === 0) {
                  gsap.to(expItems, { opacity: 1, duration: 0.3, overwrite: 'auto' });
                }
              };
              focusTriggers.push(
                ScrollTrigger.create({
                  trigger: item,
                  start: 'top 62%',
                  end: 'bottom 38%',
                  onEnter: activate,
                  onEnterBack: activate,
                  onLeave: () => deactivate(false),
                  onLeaveBack: () => deactivate(true),
                })
              );
            }
          });

          const hoverCleanups = [];
          if (desktop && expList) {
            const onListLeave = () => {
              gsap.to(expItems, { opacity: 1, duration: 0.35, ease: MOTION.ease.out, overwrite: 'auto' });
            };
            expList.addEventListener('mouseleave', onListLeave);
            hoverCleanups.push(() => expList.removeEventListener('mouseleave', onListLeave));

            expItems.forEach((item) => {
              const wrap = item.querySelector('.fb-exp-bullets-wrap');
              const list = item.querySelector('.fb-exp-bullets');
              if (!wrap || !list) return;

              const onEnter = () => {
                gsap.to(item, { opacity: 1, duration: 0.28, overwrite: 'auto' });
                const currentH = wrap.getBoundingClientRect().height;
                gsap.set(list, { paddingTop: 4, paddingBottom: 6 });
                gsap.fromTo(
                  wrap,
                  { height: currentH },
                  { height: 'auto', duration: 0.35, ease: MOTION.ease.out, overwrite: 'auto' }
                );
              };
              const onLeave = () => {
                const currentH = wrap.getBoundingClientRect().height;
                gsap.set(list, { paddingTop: 0, paddingBottom: 0 });
                gsap.fromTo(
                  wrap,
                  { height: currentH },
                  { height: 'auto', duration: 0.3, ease: MOTION.ease.out, overwrite: 'auto' }
                );
              };

              item.addEventListener('mouseenter', onEnter);
              item.addEventListener('mouseleave', onLeave);
              hoverCleanups.push(() => {
                item.removeEventListener('mouseenter', onEnter);
                item.removeEventListener('mouseleave', onLeave);
                gsap.set(list, { clearProps: 'paddingTop,paddingBottom' });
                gsap.set(wrap, { clearProps: 'height' });
              });
            });
          }

          return () => {
            focusTriggers.forEach((t) => t.kill());
            hoverCleanups.forEach((fn) => fn());
            splitInstances.forEach((s) => s.revert());
            gsap.set(expItems, { clearProps: 'opacity,transform' });
          };
        }
      );
    },
    { scope: sectionRef }
  );
}
