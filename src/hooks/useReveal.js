import { gsap, useGSAP, SplitText, MOTION, getQuery } from '../config/motion';

/**
 * Reusable scroll reveal hook supporting fadeUp, clipMedia, wordScrub, and counter reveals.
 */
export function useReveal(
  scopeRef,
  selector,
  {
    type = 'fadeUp',
    start = 'top 84%',
    end = 'bottom 58%',
    stagger = MOTION.stagger.items,
    duration = MOTION.duration.base,
    trigger,
    dependencies = [],
  } = {}
) {
  useGSAP(
    () => {
      if (!scopeRef?.current) return;
      const targets = Array.from(scopeRef.current.querySelectorAll(selector));
      if (!targets.length) return;
      const triggerEl = trigger ? scopeRef.current.querySelector(trigger) || targets[0] : targets[0];

      const mm = gsap.matchMedia();

      mm.add(getQuery('allowMotion'), () => {
        if (type === 'clipMedia') {
          targets.forEach((el, idx) => {
            const inner = el.querySelector('.media-slot-box') || el;
            const tl = gsap.timeline({
              scrollTrigger: {
                trigger: el,
                start,
                once: true,
              },
            });

            tl.fromTo(
              el,
              { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.4 },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                opacity: 1,
                duration: MOTION.duration.slow,
                delay: idx * 0.05,
                ease: MOTION.ease.expo,
                clearProps: 'clipPath,opacity',
              }
            );

            if (inner !== el) {
              tl.fromTo(
                inner,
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
          });
          return undefined;
        }

        if (type === 'wordScrub') {
          const split = new SplitText(targets, { type: 'words' });
          gsap.fromTo(
            split.words,
            { opacity: 0.2 },
            {
              opacity: 1,
              stagger: 0.06,
              ease: 'none',
              scrollTrigger: {
                trigger: triggerEl,
                start,
                end,
                scrub: true,
              },
            }
          );
          return () => split.revert();
        }

        if (type === 'counter') {
          targets.forEach((el) => {
            const raw = Number(el.dataset.countTarget ?? el.textContent);
            const suffix = el.dataset.countSuffix || '';
            const decimals = Number(el.dataset.countDecimals || 0);
            const snapStep = el.dataset.countSnap ? Number(el.dataset.countSnap) : null;
            if (!Number.isFinite(raw)) return;

            const state = { val: 0 };
            const tweenVars = {
              val: raw,
              duration,
              ease: MOTION.ease.out,
              scrollTrigger: {
                trigger: el,
                start,
                once: true,
              },
              onUpdate: () => {
                el.textContent = `${state.val.toFixed(decimals)}${suffix}`;
              },
            };
            if (snapStep && Number.isFinite(snapStep)) {
              tweenVars.snap = { val: snapStep };
            }
            gsap.to(state, tweenVars);
          });
          return undefined;
        }

        gsap.from(targets, {
          y: MOTION.distances.revealY,
          opacity: 0,
          duration,
          stagger,
          ease: MOTION.ease.out,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: triggerEl,
            start,
            once: true,
          },
        });
        return undefined;
      });

      mm.add(getQuery('reduced'), () => {
        if (type === 'wordScrub' || type === 'counter') return;
        gsap.from(targets, {
          opacity: 0,
          duration: MOTION.duration.reducedFade,
          ease: MOTION.ease.gentle,
          clearProps: 'opacity',
          scrollTrigger: {
            trigger: triggerEl,
            start,
            once: true,
          },
        });
      });
    },
    { scope: scopeRef, dependencies }
  );
}
