import {
  gsap,
  useGSAP,
  ScrollTrigger,
  MOTION,
  scrollToTarget,
  getQuery,
} from '../../config/motion';
import {
  registerHeroSnapGoTo,
  setHeroPanelActive,
  setHeaderHeroDark,
  setHeroSwapPaused,
  emitHeroNextPanelReveal,
  isMenuSnapPaused,
  setActivePanelId,
} from '../../config/heroSnap';

/**
 * Coordinates hero scroll-out parallax/split, hero -> next panel card shrink transition,
 * unified panel snapping (disabled inside pins & tall panels), active panel tracking,
 * and keyboard (Arrow / PageUp / PageDown / Space / Home / End) navigation.
 */
export function useHeroScroll(pageRef, preloaderDone = true) {
  useGSAP(
    () => {
      if (!preloaderDone) return undefined;
      const root = pageRef.current;
      const heroEl = root?.querySelector('#home');
      const aboutEl = root?.querySelector('#about');
      if (!root || !heroEl || !aboutEl) return undefined;

      const panels = Array.from(root.querySelectorAll('.panel'));

      setActivePanelId('home');
      setHeaderHeroDark(false);
      setHeroPanelActive(window.scrollY < (heroEl.offsetHeight || window.innerHeight) * 0.5);

      const unregisterGoTo = registerHeroSnapGoTo((target, offset = 0) => {
        scrollToTarget(target, offset, {
          duration: MOTION.snap.scrollToDuration,
          ease: MOTION.snap.scrollToEase,
        });
      });

      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: getQuery('desktop'),
          mobile: getQuery('mobile'),
          reduced: getQuery('reduced'),
        },
        (ctx) => {
          const { desktop, reduced } = ctx.conditions;
          const isMobileLayout = !desktop && window.innerWidth < 768;

          // Shared active-panel trackers (desktop, mobile, and reduced)
          const panelTriggers = panels.map((el) =>
            ScrollTrigger.create({
              trigger: el,
              start: 'top 45%',
              end: 'bottom 45%',
              onEnter: () => setActivePanelId(el.id),
              onEnterBack: () => setActivePanelId(el.id),
            })
          );

          const snapZonesTriggers = panels.map((el) =>
            ScrollTrigger.create({
              trigger: el,
              start: 'top top',
              end: 'bottom top',
            })
          );

          if (reduced) {
            setHeroPanelActive(true);
            setHeroSwapPaused(false);
            setHeaderHeroDark(false);
            return () => {
              panelTriggers.forEach((t) => t.kill());
              snapZonesTriggers.forEach((t) => t.kill());
            };
          }

          const cfg = MOTION.heroOut;
          const portraitStage = heroEl.querySelector('.hero-portrait-stage');
          const fxScale = heroEl.querySelector('.hero-fx-scale');
          const leftWord = heroEl.querySelector('.hero-word--left');
          const rightWord = heroEl.querySelector('.hero-word--right');
          const topoLayer = heroEl.querySelector('.hero-topo-layer');
          const scrollCue = heroEl.querySelector('.hero-scroll-cue');
          const taglineTrack = heroEl.querySelector('.hero-tagline-track');
          const fadesOut = heroEl.querySelectorAll('.lando-hero-top');
          const bottomEl = heroEl.querySelector('.lando-hero-bottom');

          const cardClipEnd = isMobileLayout ? cfg.cardClipMobile : cfg.cardClipDesktop;
          const wordOffset = desktop ? cfg.wordSplitXPercent : 18;
          const figDriftY = desktop ? cfg.figureDriftYPercent : -4;
          const figScaleEnd = desktop ? cfg.figureScaleEnd : 1.03;

          const heroTl = gsap.timeline({ paused: true });

          // Scroll cue fades out in the first 5%
          if (scrollCue) {
            heroTl.to(scrollCue, { opacity: 0, y: 10, duration: cfg.scrollCueFadeProgress, ease: 'power1.out' }, 0);
          }

          // Figure drifts up 8% and scales 1 -> 1.06
          if (fxScale) {
            heroTl.fromTo(
              fxScale,
              { yPercent: 0, scale: 1 },
              { yPercent: figDriftY, scale: figScaleEnd, ease: MOTION.ease.scrub, duration: 0.7 },
              0
            );
          }

          // SUMIT / VISHNU words move apart and fade
          if (leftWord) {
            heroTl.to(leftWord, { xPercent: -wordOffset, opacity: 0, duration: 0.48, ease: 'power2.out' }, 0);
          }
          if (rightWord) {
            heroTl.to(rightWord, { xPercent: wordOffset, opacity: 0, duration: 0.48, ease: 'power2.out' }, 0);
          }

          // Contour background 0.5x speed parallax
          if (topoLayer && desktop) {
            heroTl.fromTo(topoLayer, { yPercent: 0 }, { yPercent: cfg.topoParallaxYPercent, ease: MOTION.ease.scrub, duration: 1 }, 0);
          }

          // Card shrink + off-white -> #1E212B hero-to-panel transition
          if (portraitStage) {
            heroTl.fromTo(
              portraitStage,
              { clipPath: cfg.cardClipStart },
              { clipPath: cardClipEnd, ease: 'power2.inOut', duration: 0.72 },
              0.12
            );
          }

          heroTl
            .fromTo(
              heroEl,
              { backgroundColor: cfg.bgColors.start },
              { backgroundColor: cfg.bgColors.end, ease: MOTION.ease.scrub, duration: 0.78 },
              0.12
            )
            .to(fadesOut, { opacity: 0, duration: 0.35, ease: 'power2.out' }, 0.05)
            .to(bottomEl, { yPercent: 100, opacity: 0, duration: 0.35, ease: 'power2.in' }, 0.15)
            .fromTo(aboutEl, { y: 24 }, { y: 0, ease: 'power2.out', duration: 0.5 }, 0.5);

          let revealedNext = false;
          let velResetTimer = null;

          const heroExitTrig = ScrollTrigger.create({
            id: 'hero-transition',
            trigger: heroEl,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.25,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              heroTl.progress(p);
              const onHero = p < 0.45;
              setHeroPanelActive(onHero);
              setHeroSwapPaused(p >= 0.7);
              setHeaderHeroDark(p > 0.25 && p < 0.92);

              if (!revealedNext && p >= 0.62) {
                revealedNext = true;
                emitHeroNextPanelReveal();
              } else if (revealedNext && p < 0.2) {
                revealedNext = false;
              }

              // Speed up tagline marquee with scroll velocity on desktop
              if (desktop && taglineTrack) {
                const vel = Math.abs(self.getVelocity());
                const trackTweens = gsap.getTweensOf(taglineTrack);
                if (vel > 40 && trackTweens.length) {
                  gsap.to(trackTweens, {
                    timeScale: gsap.utils.clamp(1, 5.5, 1 + vel / 350),
                    duration: 0.25,
                    overwrite: 'auto',
                  });
                  clearTimeout(velResetTimer);
                  velResetTimer = setTimeout(() => {
                    gsap.to(trackTweens, { timeScale: 1, duration: 0.7, ease: MOTION.ease.out });
                  }, 220);
                }
              }
            },
            onLeaveBack: () => {
              heroTl.progress(0);
              setHeroPanelActive(true);
              setHeroSwapPaused(false);
              setHeaderHeroDark(false);
            },
          });

          // Panel snap coordinates
          let panelZones = [];
          const computeZones = () => {
            const vh = window.innerHeight || 1;
            panelZones = snapZonesTriggers.map((st, idx) => {
              const el = panels[idx];
              const h = el?.offsetHeight || vh;
              const start = Math.round(st.start);
              const end = Math.round(start + h);
              return {
                id: el?.id || `panel-${idx}`,
                start,
                end,
                isTaller: h > vh + 28,
              };
            });
          };
          computeZones();
          ScrollTrigger.addEventListener('refresh', computeZones);

          const snapFn = (value) => {
            if (isMenuSnapPaused()) return value;
            const maxScroll = ScrollTrigger.maxScroll(window);
            if (!maxScroll || !panelZones.length) return value;

            const curY = value * maxScroll;
            const allPins = ScrollTrigger.getAll().filter((st) => st.pin);
            for (const pinSt of allPins) {
              if (curY >= pinSt.start - 8 && curY <= pinSt.end + 8) {
                return value;
              }
            }

            const vh = window.innerHeight || 1;
            for (const z of panelZones) {
              if (z.isTaller && curY > z.start + 16 && curY < z.end - vh - 16) {
                return value;
              }
            }

            let nearestY = panelZones[0].start;
            let minDist = Math.abs(curY - nearestY);
            for (const z of panelZones) {
              const d = Math.abs(curY - z.start);
              if (d < minDist) {
                minDist = d;
                nearestY = z.start;
              }
            }

            if (window.innerWidth < 768 && minDist / vh > MOTION.snap.mobileProximity) {
              return value;
            }

            return Math.min(1, Math.max(0, nearestY / maxScroll));
          };

          const snapTrig = ScrollTrigger.create({
            id: 'panel-snap',
            start: 0,
            end: 'max',
            snap: {
              snapTo: snapFn,
              duration: { min: MOTION.snap.durationMin, max: MOTION.snap.durationMax },
              delay: window.innerWidth < 768 ? 0.16 : MOTION.snap.delay,
              ease: MOTION.snap.ease,
              inertia: false,
            },
          });

          let lastKeyTs = 0;
          const onKeyDown = (e) => {
            if (e.ctrlKey || e.metaKey || e.altKey || isMenuSnapPaused()) return;
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) {
              return;
            }
            const keys = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', 'Home', 'End'];
            const key = e.code === 'Space' ? 'Space' : e.key;
            if (!keys.includes(key)) return;
            if (key === 'Space' && (tag === 'A' || tag === 'BUTTON')) return;

            const now = Date.now();
            if (now - lastKeyTs < 320) {
              e.preventDefault();
              return;
            }

            const y = window.scrollY;
            const vh = window.innerHeight || 1;
            const activePin = ScrollTrigger.getAll().find(
              (st) => st.pin && y >= st.start - 8 && y <= st.end + 8
            );
            if (
              activePin &&
              (key === 'ArrowDown' || key === 'ArrowUp' || key === 'PageDown' || key === 'PageUp')
            ) {
              return;
            }

            computeZones();
            if (!panelZones.length) return;

            let curIdx = 0;
            for (let i = 0; i < panelZones.length; i++) {
              if (y >= panelZones[i].start - vh * 0.35) curIdx = i;
            }

            const curZone = panelZones[curIdx];
            if (key === 'Home') {
              e.preventDefault();
              lastKeyTs = now;
              scrollToTarget(panelZones[0].start);
              return;
            }
            if (key === 'End') {
              e.preventDefault();
              lastKeyTs = now;
              scrollToTarget(panelZones[panelZones.length - 1].start);
              return;
            }

            const forward = key === 'ArrowDown' || key === 'PageDown' || key === 'Space';
            if (curZone?.isTaller) {
              if (forward && y < curZone.end - vh - 24) return;
              if (!forward && y > curZone.start + 24) return;
            }

            e.preventDefault();
            lastKeyTs = now;
            const nextIdx = forward
              ? Math.min(panelZones.length - 1, curIdx + 1)
              : Math.max(0, curIdx - 1);
            scrollToTarget(panelZones[nextIdx].start);
          };

          window.addEventListener('keydown', onKeyDown);

          return () => {
            clearTimeout(velResetTimer);
            window.removeEventListener('keydown', onKeyDown);
            ScrollTrigger.removeEventListener('refresh', computeZones);
            panelTriggers.forEach((t) => t.kill());
            snapZonesTriggers.forEach((t) => t.kill());
            snapTrig.kill();
            heroExitTrig.kill();
            heroTl.kill();
            gsap.set(aboutEl, { clearProps: 'transform' });
            gsap.set(heroEl, { clearProps: 'backgroundColor' });
            gsap.set(
              heroEl.querySelectorAll('.hero-portrait-stage, .hero-fx-scale, .hero-word--left, .hero-word--right, .hero-topo-layer, .hero-scroll-cue, .lando-hero-top, .lando-hero-bottom'),
              { clearProps: 'all' }
            );
          };
        }
      );

      return () => {
        unregisterGoTo();
      };
    },
    { scope: pageRef, dependencies: [preloaderDone] }
  );
}
