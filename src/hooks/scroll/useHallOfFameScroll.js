import {
  gsap,
  useGSAP,
  ScrollTrigger,
  MOTION,
  isFxForced,
} from '../../config/motion';

/**
 * Hall of Fame pinned horizontal scroll:
 * - Pins section and translates card track horizontally (+= scrollWidth - viewportWidth).
 * - Active nearest-center card scales to 1.04 while others dim to 0.7 via containerAnimation triggers.
 * - Velocity skewX (+/-4deg max) eases back to 0.
 * - Heading parallaxes opposite to the track on desktop; mobile switches to native swipe carousel.
 */
export function useHallOfFameScroll({
  sectionRef,
  viewportRef,
  trackRef,
  progressFillRef,
  scrollCueRef,
  pinTriggerRef,
  cardCount,
  onIndexChange,
}) {
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      const pinMedia = isFxForced()
        ? '(min-width: 768px)'
        : `(min-width: 768px) and ${MOTION.queries.allowMotion}`;
      const reducedMedia = isFxForced() ? '(max-width: 0px)' : MOTION.queries.reduced;

      mm.add(pinMedia, () => {
        const section = sectionRef.current;
        const track = trackRef.current;
        const viewport = viewportRef.current;
        if (!section || !track || !viewport) return undefined;

        const cards = Array.from(track.querySelectorAll('.hof-card'));
        const heading = section.querySelector('.hof-heading');
        const hcfg = MOTION.hallOfFame;
        const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);
        const skewTo = gsap.quickTo(track, 'skewX', { duration: 0.35, ease: MOTION.ease.out });
        let skewReset = null;
        let cueHidden = false;

        gsap.from(cards, {
          y: 36,
          opacity: 0,
          duration: MOTION.duration.base,
          stagger: MOTION.stagger.items,
          ease: MOTION.ease.out,
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: section, start: 'top 82%', once: true },
        });

        const hTween = gsap.to(track, {
          x: () => -getDistance(),
          ease: 'none',
          scrollTrigger: {
            id: 'projects-pin',
            trigger: section,
            start: 'top top',
            end: () => `+=${Math.max(400, getDistance())}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              if (progressFillRef.current) {
                gsap.set(progressFillRef.current, { scaleX: p });
              }

              const nextIdx = Math.min(cardCount - 1, Math.round(p * (cardCount - 1)));
              onIndexChange(nextIdx);

              const vel = self.getVelocity();
              skewTo(gsap.utils.clamp(-MOTION.projects.skewMax, MOTION.projects.skewMax, vel / 450));
              clearTimeout(skewReset);
              skewReset = setTimeout(() => skewTo(0), 150);

              if (!cueHidden && p > 0.04 && scrollCueRef.current) {
                cueHidden = true;
                gsap.to(scrollCueRef.current, { opacity: 0, duration: 0.3, overwrite: 'auto' });
              } else if (cueHidden && p <= 0.02 && scrollCueRef.current) {
                cueHidden = false;
                gsap.to(scrollCueRef.current, { opacity: 0.78, duration: 0.3, overwrite: 'auto' });
              }
            },
          },
        });

        pinTriggerRef.current = hTween.scrollTrigger;

        // Per-card containerAnimation triggers: active nearest center -> scale 1.04, others 0.7 opacity
        const cardTrigs = cards.map((card, idx) => {
          gsap.set(card, {
            scale: idx === 0 ? hcfg.activeScale : 1,
            opacity: idx === 0 ? 1 : hcfg.inactiveOpacity,
          });
          return ScrollTrigger.create({
            trigger: card,
            containerAnimation: hTween,
            start: 'center 72%',
            end: 'center 28%',
            onEnter: () => {
              onIndexChange(idx);
              gsap.to(card, { scale: hcfg.activeScale, opacity: 1, duration: 0.32, ease: MOTION.ease.out, overwrite: 'auto' });
            },
            onEnterBack: () => {
              onIndexChange(idx);
              gsap.to(card, { scale: hcfg.activeScale, opacity: 1, duration: 0.32, ease: MOTION.ease.out, overwrite: 'auto' });
            },
            onLeave: () => {
              gsap.to(card, { scale: 1, opacity: hcfg.inactiveOpacity, duration: 0.32, ease: MOTION.ease.out, overwrite: 'auto' });
            },
            onLeaveBack: () => {
              if (idx > 0) {
                gsap.to(card, { scale: 1, opacity: hcfg.inactiveOpacity, duration: 0.32, ease: MOTION.ease.out, overwrite: 'auto' });
              }
            },
          });
        });

        // Heading parallaxes gently opposite to the track
        let headingTween = null;
        if (heading) {
          headingTween = gsap.fromTo(
            heading,
            { xPercent: 0 },
            {
              xPercent: hcfg.headingParallaxXPercent,
              ease: MOTION.ease.scrub,
              scrollTrigger: {
                trigger: section,
                start: 'top top',
                end: () => `+=${Math.max(400, getDistance())}`,
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            }
          );
        }

        return () => {
          clearTimeout(skewReset);
          pinTriggerRef.current = null;
          cardTrigs.forEach((t) => t.kill());
          headingTween?.kill();
          hTween.scrollTrigger?.kill();
          hTween.kill();
          gsap.set([track, heading, ...cards].filter(Boolean), { clearProps: 'transform,opacity' });
        };
      });

      mm.add(reducedMedia, () => {
        gsap.from('.hof-card', {
          opacity: 0,
          duration: MOTION.duration.reducedFade,
          ease: MOTION.ease.gentle,
          clearProps: 'opacity',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 85%', once: true },
        });
      });
    },
    { scope: sectionRef, dependencies: [cardCount] }
  );
}
