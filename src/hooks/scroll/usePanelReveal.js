import {
  gsap,
  useGSAP,
  ScrollTrigger,
  MOTION,
  getQuery,
} from '../../config/motion';

/**
 * Shared panel reveal & leave choreography hook.
 * Annotate elements inside a Panel with:
 *   data-reveal="eyebrow" | "heading" | "paragraph" | "card" | "chip"
 *   data-reveal-inner (on inner media inside data-reveal="card")
 *   data-panel-content (optional wrapper to receive subtle leave scrub)
 */
export function usePanelReveal(rootRef, options = {}) {
  const { skipLeave = false, staggerBase = 0 } = options;

  useGSAP(
    () => {
      const root = rootRef?.current;
      if (!root) return undefined;

      const cfg = MOTION.panelReveal;
      const eyebrows = gsap.utils.toArray('[data-reveal="eyebrow"]', root);
      const headings = gsap.utils.toArray('[data-reveal="heading"]', root);
      const paragraphs = gsap.utils.toArray('[data-reveal="paragraph"]', root);
      const cards = gsap.utils.toArray('[data-reveal="card"]', root);
      const chips = gsap.utils.toArray('[data-reveal="chip"]', root);
      const contentTarget = root.querySelector('[data-panel-content]') || null;

      const mm = gsap.matchMedia();

      // Standard motion (desktop & touch)
      mm.add(getQuery('allowMotion'), () => {
        const lineTargets = headings;
        const accentWords = [];
        headings.forEach((h) => {
          const acc = h.querySelectorAll('.accent-word, em');
          acc.forEach((el) => accentWords.push(el));
        });

        const cardInners = cards
          .map((c) => c.querySelector('[data-reveal-inner], img, video, canvas'))
          .filter(Boolean);

        // Set initial hidden states cleanly before scroll enters
        if (eyebrows.length) gsap.set(eyebrows, { y: cfg.eyebrowY, opacity: 0 });
        if (lineTargets.length) gsap.set(lineTargets, { y: cfg.paragraphY, opacity: 0 });
        if (paragraphs.length) gsap.set(paragraphs, { y: cfg.paragraphY, opacity: 0 });
        if (cards.length) gsap.set(cards, { clipPath: 'inset(100% 0% 0% 0%)' });
        if (cardInners.length) gsap.set(cardInners, { scale: cfg.cardScaleFrom });
        if (chips.length) gsap.set(chips, { scale: cfg.chipScaleFrom, opacity: 0 });

        let hasEntered = false;
        let enterTl = null;

        const playEnter = (isReplay = false) => {
          if (enterTl) enterTl.kill();
          const tl = gsap.timeline({ delay: isReplay ? 0 : staggerBase });
          enterTl = tl;

          if (eyebrows.length) {
            tl.fromTo(
              eyebrows,
              { y: isReplay ? 6 : cfg.eyebrowY, opacity: isReplay ? 0.45 : 0 },
              {
                y: 0,
                opacity: 1,
                duration: isReplay ? 0.45 : cfg.eyebrowDuration,
                ease: 'power3.out',
                stagger: 0.05,
              },
              0
            );
          }

          if (lineTargets.length) {
            tl.fromTo(
              lineTargets,
              { y: isReplay ? 12 : cfg.paragraphY, opacity: isReplay ? 0.55 : 0 },
              {
                y: 0,
                opacity: 1,
                duration: isReplay ? 0.45 : cfg.headingDuration,
                ease: 'power4.out',
                stagger: isReplay ? 0.04 : cfg.headingStagger,
                onComplete: () => {
                  accentWords.forEach((w) => w.classList.add('is-underlined'));
                },
              },
              0.04
            );
          }

          if (paragraphs.length) {
            tl.fromTo(
              paragraphs,
              { y: isReplay ? 10 : cfg.paragraphY, opacity: isReplay ? 0.5 : 0 },
              {
                y: 0,
                opacity: 1,
                duration: isReplay ? 0.45 : cfg.paragraphDuration,
                ease: 'power3.out',
                stagger: isReplay ? 0.03 : cfg.paragraphStagger,
              },
              0.12
            );
          }

          if (cards.length) {
            tl.fromTo(
              cards,
              { clipPath: isReplay ? 'inset(12% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)' },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: isReplay ? 0.45 : cfg.cardDuration,
                ease: 'power4.out',
                stagger: isReplay ? 0.04 : cfg.cardStagger,
              },
              0.14
            );
            if (cardInners.length) {
              tl.fromTo(
                cardInners,
                { scale: isReplay ? 1.05 : cfg.cardScaleFrom },
                {
                  scale: 1,
                  duration: isReplay ? 0.45 : cfg.cardDuration,
                  ease: 'power3.out',
                  stagger: isReplay ? 0.04 : cfg.cardStagger,
                },
                0.14
              );
            }
          }

          if (chips.length) {
            tl.fromTo(
              chips,
              { scale: isReplay ? 0.94 : cfg.chipScaleFrom, opacity: isReplay ? 0.5 : 0 },
              {
                scale: 1,
                opacity: 1,
                duration: isReplay ? 0.4 : cfg.chipDuration,
                ease: cfg.chipEase,
                stagger: isReplay ? 0.015 : cfg.chipStagger,
              },
              0.2
            );
          }
        };

        const enterTrig = ScrollTrigger.create({
          trigger: root,
          start: cfg.start,
          end: 'bottom 20%',
          refreshPriority: -15,
          onEnter: () => {
            if (!hasEntered) {
              hasEntered = true;
              playEnter(false);
            }
          },
          onEnterBack: () => {
            playEnter(true);
          },
        });

        let leaveTl = null;
        if (!skipLeave && contentTarget) {
          const leaveStartPct = Math.round(cfg.leaveRatio * 100);
          leaveTl = gsap.timeline({
            scrollTrigger: {
              trigger: root,
              start: `bottom ${leaveStartPct}%`,
              end: 'bottom top',
              scrub: true,
              refreshPriority: -22,
              invalidateOnRefresh: true,
            },
          });
          leaveTl.fromTo(
            contentTarget,
            { y: '0vh', opacity: 1 },
            { y: cfg.leaveY, opacity: cfg.leaveOpacity, ease: 'none' },
            0
          );
        }

        return () => {
          enterTrig.kill();
          if (enterTl) enterTl.kill();
          if (leaveTl) {
            leaveTl.scrollTrigger?.kill();
            leaveTl.kill();
          }
          accentWords.forEach((w) => w.classList.remove('is-underlined'));
          gsap.set([eyebrows, lineTargets, paragraphs, cards, cardInners, chips].flat().filter(Boolean), {
            clearProps: 'transform,opacity,clipPath',
          });
        };
      });

      // Reduced motion: simple 0.3s opacity fade
      mm.add(getQuery('reduced'), () => {
        const allTargets = [...eyebrows, ...headings, ...paragraphs, ...cards, ...chips];
        if (!allTargets.length) return undefined;
        gsap.set(allTargets, { opacity: 0 });
        const st = ScrollTrigger.create({
          trigger: root,
          start: 'top 85%',
          once: true,
          onEnter: () => {
            gsap.to(allTargets, {
              opacity: 1,
              duration: cfg.reducedDuration,
              ease: 'power2.out',
              stagger: 0.02,
            });
          },
        });
        return () => st.kill();
      });

      return () => mm.revert();
    },
    { scope: rootRef, dependencies: [] }
  );
}
