import {
  gsap,
  useGSAP,
  ScrollTrigger,
  MOTION,
  getQuery,
  getLenisInstance,
  isFxForced,
} from '../../config/motion';
import {
  setHeroPanelActive,
  setHeaderHeroDark,
  setHeroSwapPaused,
  emitHeroNextPanelReveal,
} from '../../config/heroSnap';
import { applyThemeTokens } from './useThemeController';
import { registerPinned } from '../../lib/scroll/engine';

/**
 * Coordinates the pinned scroll-driven hero exit (Phase A shrink + dark bg,
 * Phase B opposing bands with constant drift + Lenis velocity boost,
 * Phase C script draw -> morph to real signature lockup -> hand-off to statement panel),
 * unified panel snapping, active panel tracking, and keyboard navigation.
 */
export function useHeroScroll(pageRef, preloaderDone = true) {
  useGSAP(
    () => {
      if (!preloaderDone) return undefined;
      const root = pageRef.current;
      const heroEl = root?.querySelector('#home');
      const aboutEl = root?.querySelector('#about');
      if (!root || !heroEl || !aboutEl) return undefined;

      setHeaderHeroDark(false);
      setHeroPanelActive(window.scrollY < (heroEl.offsetHeight || window.innerHeight) * 0.5);

      const fxForced = isFxForced();
      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: fxForced ? '(min-width: 768px) and (min-height: 541px)' : '(max-width: 0px)',
          tabletPortrait: fxForced
            ? '(min-width: 768px) and (max-width: 1023px) and (orientation: portrait)'
            : '(max-width: 0px)',
          shortLandscape: fxForced
            ? '(max-height: 540px) and (orientation: landscape)'
            : '(max-width: 0px)',
          mobile: fxForced ? '(max-width: 767px) and (min-height: 541px)' : '(max-width: 0px)',
          reduced: getQuery('reduced'),
        },
        (ctx) => {
          const { desktop, tabletPortrait, shortLandscape, mobile, reduced } = ctx.conditions;
          const isMobileLayout = Boolean((mobile || shortLandscape) && !desktop);
          const isPortraitTablet = Boolean(tabletPortrait && !isMobileLayout);

          const cardEl = heroEl.querySelector('.card');
          const darkBackdropEl = heroEl.querySelector('.hero-dark-backdrop');
          const innerEl = heroEl.querySelector('.hero-inner');
          const cardDimEl = heroEl.querySelector('.card-dim');
          const bandsEl = heroEl.querySelector('.bands');
          const bandRow1 = heroEl.querySelector('.hero-band-row--1');
          const bandRow2 = heroEl.querySelector('.hero-band-row--2');
          const bandTrack1 = heroEl.querySelector('.hero-band-track--1');
          const bandTrack2 = heroEl.querySelector('.hero-band-track--2');
          const leftWord = heroEl.querySelector('.hero-word--left');
          const rightWord = heroEl.querySelector('.hero-word--right');
          const chromeEls = heroEl.querySelectorAll('.hero-subtitle, .hero-badge, .lando-hero-bottom');
          const lockupEl = heroEl.querySelector('.lockup');
          const lockupInner = heroEl.querySelector('.lockup-inner');
          const sigStage = heroEl.querySelector('.lockup-sig-stage');
          const scriptSvg = heroEl.querySelector('.lockup-script-svg');
          const realSig = heroEl.querySelector('.lockup-real-sig');
          const lockupWord = heroEl.querySelector('.lockup-word');

          const exitCfg = MOTION.heroExit;

          if (reduced) {
            setHeroPanelActive(true);
            setHeroSwapPaused(false);
            setHeaderHeroDark(false);
            applyThemeTokens('light', { immediate: true });

            if (lockupEl) gsap.set(lockupEl, { opacity: 0 });
            if (scriptSvg) gsap.set(scriptSvg, { opacity: 0 });
            if (realSig) gsap.set(realSig, { opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' });
            if (sigStage) gsap.set(sigStage, { scale: exitCfg.phaseC.sigFinalScale });
            if (lockupWord) gsap.set(lockupWord, { opacity: 1, y: 0 });

            const reducedTrig = ScrollTrigger.create({
              id: 'hero-exit-reduced',
              trigger: heroEl,
              start: 'top top',
              end: 'bottom 35%',
              onLeave: () => {
                if (innerEl) {
                  gsap.to(innerEl, {
                    opacity: 0,
                    duration: exitCfg.reducedCrossfadeDuration,
                    ease: 'power2.out',
                    overwrite: 'auto',
                  });
                }
                if (lockupEl) {
                  gsap.to(lockupEl, {
                    opacity: 1,
                    duration: exitCfg.reducedCrossfadeDuration,
                    ease: 'power2.out',
                    overwrite: 'auto',
                  });
                }
                applyThemeTokens('dark', { immediate: false });
                setHeaderHeroDark(true);
              },
              onEnterBack: () => {
                if (innerEl) {
                  gsap.to(innerEl, {
                    opacity: 1,
                    duration: exitCfg.reducedCrossfadeDuration,
                    ease: 'power2.out',
                    overwrite: 'auto',
                  });
                }
                if (lockupEl) {
                  gsap.to(lockupEl, {
                    opacity: 0,
                    duration: exitCfg.reducedCrossfadeDuration,
                    ease: 'power2.out',
                    overwrite: 'auto',
                  });
                }
                applyThemeTokens('light', { immediate: false });
                setHeaderHeroDark(false);
              },
            });

            return () => {
              reducedTrig.kill();
              gsap.set([innerEl, lockupEl, scriptSvg, realSig, sigStage, lockupWord].filter(Boolean), {
                clearProps: 'all',
              });
            };
          }

          const { phaseA, phaseB, phaseC } = exitCfg;
          const innerScale = shortLandscape
            ? 0.62
            : isPortraitTablet
              ? 0.8
              : isMobileLayout
                ? phaseA.innerScaleMobile
                : phaseA.innerScaleDesktop;
          const innerY = shortLandscape
            ? '1vh'
            : isPortraitTablet
              ? '4vh'
              : isMobileLayout
                ? phaseA.innerYMobile
                : phaseA.innerYDesktop;
          const endDistance = isMobileLayout ? exitCfg.endMobile : exitCfg.endDesktop;

          const clipMid = shortLandscape
            ? { v: 12, h: 28, r: 14 }
            : isPortraitTablet
              ? { v: 22, h: 14, r: 14 }
              : isMobileLayout
                ? { v: 14, h: 10, r: 14 }
                : { v: 20, h: 23, r: 14 };
          const clipEnd = shortLandscape
            ? { v: 18, h: 32, r: 14 }
            : isPortraitTablet
              ? { v: 26, h: 18, r: 14 }
              : isMobileLayout
                ? { v: 22, h: 16, r: 14 }
                : { v: 24, h: 28, r: 14 };
          const clipState = { v: 0, h: 0, r: 0 };
          const applyCardClip = () => {
            if (!cardEl) return;
            cardEl.style.clipPath = `inset(${clipState.v.toFixed(3)}vh ${clipState.h.toFixed(3)}vw ${clipState.v.toFixed(3)}vh ${clipState.h.toFixed(3)}vw round ${clipState.r.toFixed(2)}px)`;
          };

          const checkScriptFontLoaded = () => {
            if (typeof document === 'undefined' || !document.fonts) return false;
            for (const face of document.fonts) {
              if (face.family.replace(/['"]/g, '') === exitCfg.scriptFontFamily && face.status === 'loaded') {
                return true;
              }
            }
            return false;
          };

          // Check whether handwriting font is available (fallback to real signature if it fails to load)
          let scriptFontLoaded = checkScriptFontLoaded();

          if (!scriptFontLoaded && typeof document !== 'undefined' && document.fonts?.load) {
            document.fonts
              .load(`400 48px "${exitCfg.scriptFontFamily}"`)
              .then(() => {
                if (checkScriptFontLoaded()) {
                  scriptFontLoaded = true;
                  lockupEl?.classList.remove('is-no-script-font');
                }
              })
              .catch(() => {});
          }

          // Initial resting state (zero FOUC)
          applyThemeTokens('light', { immediate: true });
          if (cardEl) {
            gsap.set(cardEl, { scale: 1, y: 0, opacity: 1 });
            applyCardClip();
          }
          if (darkBackdropEl) gsap.set(darkBackdropEl, { opacity: 0 });
          if (innerEl) gsap.set(innerEl, { scale: 1, y: 0, transformOrigin: '50% 50%' });
          if (cardDimEl) gsap.set(cardDimEl, { opacity: 0 });
          if (bandsEl) gsap.set(bandsEl, { opacity: 0 });
          if (bandRow1) gsap.set(bandRow1, { xPercent: phaseB.row1FromXPercent });
          if (bandRow2) gsap.set(bandRow2, { xPercent: phaseB.row2FromXPercent });
          if (lockupEl) gsap.set(lockupEl, { opacity: 0 });
          if (lockupInner) gsap.set(lockupInner, { y: 0, opacity: 1 });
          if (sigStage) gsap.set(sigStage, { scale: 1, transformOrigin: '50% 90%' });
          if (lockupWord) gsap.set(lockupWord, { y: phaseC.wordFromY, opacity: 0 });

          if (exitCfg.signatureMorph) {
            if (scriptSvg) {
              gsap.set(scriptSvg, {
                clipPath: 'inset(0% 100% 0% 0%)',
                rotation: phaseC.scriptRotate,
                opacity: 1,
                filter: 'drop-shadow(0 0 12px rgba(200, 255, 46, 0.35)) blur(0px)',
              });
            }
            if (realSig) {
              gsap.set(realSig, {
                clipPath: 'inset(0% 0% 0% 0%)',
                opacity: 0,
                filter: `blur(${phaseC.morphBlurPx}px)`,
              });
            }
          } else {
            if (scriptSvg) gsap.set(scriptSvg, { opacity: 0 });
            if (sigStage) gsap.set(sigStage, { scale: phaseC.sigFinalScale });
            if (realSig) {
              gsap.set(realSig, {
                clipPath: 'inset(0% 100% 0% 0%)',
                opacity: 1,
                filter: 'blur(0px)',
              });
            }
          }

          // Master scrubbed timeline normalized to [0.00 .. 1.00]
          const tl = gsap.timeline({ paused: true });

          // --- PHASE A: SHRINK (0.00 to 0.40) ---
          if (cardEl) {
            tl.to(
              clipState,
              {
                v: clipMid.v,
                h: clipMid.h,
                r: clipMid.r,
                ease: phaseA.cardClipEase,
                duration: phaseA.cardClipEnd,
                onUpdate: applyCardClip,
              },
              0
            );
          }

          if (innerEl) {
            tl.to(
              innerEl,
              {
                scale: innerScale,
                y: innerY,
                ease: phaseA.cardClipEase,
                duration: phaseA.cardClipEnd,
              },
              0
            );
          }

          if (leftWord) {
            tl.to(
              leftWord,
              {
                x: `-${phaseA.wordShiftVw}vw`,
                opacity: 0,
                duration: phaseA.wordFadeEnd,
                ease: 'power2.out',
              },
              0
            );
          }

          if (rightWord) {
            tl.to(
              rightWord,
              {
                x: `${phaseA.wordShiftVw}vw`,
                opacity: 0,
                duration: phaseA.wordFadeEnd,
                ease: 'power2.out',
              },
              0
            );
          }

          if (chromeEls.length) {
            tl.to(
              chromeEls,
              {
                opacity: 0,
                duration: phaseA.chromeFadeEnd,
                ease: 'power1.out',
              },
              0
            );
          }

          const bgDuration = phaseA.bgEnd - phaseA.bgStart;
          if (darkBackdropEl) {
            tl.fromTo(
              darkBackdropEl,
              { opacity: 0 },
              {
                opacity: 1,
                duration: bgDuration,
                ease: 'none',
              },
              phaseA.bgStart
            );
          }

          if (cardDimEl) {
            tl.to(
              cardDimEl,
              {
                opacity: phaseA.cardDimMax,
                duration: bgDuration,
                ease: 'none',
              },
              phaseA.bgStart
            );
          }

          // --- PHASE B: BANDS (0.15 to 0.60) ---
          const bandDuration = phaseB.end - phaseB.start;
          if (bandsEl) {
            tl.to(
              bandsEl,
              {
                opacity: 1,
                duration: phaseB.fadeInEnd - phaseB.start,
                ease: 'power1.out',
              },
              phaseB.start
            );
          }

          if (bandRow1) {
            tl.fromTo(
              bandRow1,
              { xPercent: phaseB.row1FromXPercent },
              { xPercent: phaseB.row1ToXPercent, duration: bandDuration, ease: 'none' },
              phaseB.start
            );
          }

          if (bandRow2) {
            tl.fromTo(
              bandRow2,
              { xPercent: phaseB.row2FromXPercent },
              { xPercent: phaseB.row2ToXPercent, duration: bandDuration, ease: 'none' },
              phaseB.start
            );
          }

          // --- PHASE C: SIGNATURE REVEAL & LOCKUP (0.45 to 1.00) ---
          if (cardEl) {
            tl.to(
              clipState,
              {
                v: clipEnd.v,
                h: clipEnd.h,
                r: clipEnd.r,
                duration: phaseC.cardShrinkEnd - phaseC.cardShrinkStart,
                ease: 'power2.inOut',
                onUpdate: applyCardClip,
              },
              phaseC.cardShrinkStart
            )
              .to(
                cardEl,
                {
                  scale: phaseC.cardEndScale,
                  y: phaseC.cardEndY,
                  duration: phaseC.cardShrinkEnd - phaseC.cardShrinkStart,
                  ease: 'power2.inOut',
                },
                phaseC.cardShrinkStart
              )
              .to(
                cardEl,
                {
                  opacity: 0,
                  duration: phaseC.cardFadeEnd - phaseC.cardFadeStart,
                  ease: 'power2.in',
                },
                phaseC.cardFadeStart
              );
          }

          if (bandsEl) {
            tl.to(
              bandsEl,
              {
                opacity: phaseC.bandsDimOpacity,
                duration: phaseC.bandsDimEnd - phaseC.bandsDimStart,
                ease: 'none',
              },
              phaseC.bandsDimStart
            ).to(
              bandsEl,
              {
                opacity: 0,
                duration: phaseC.bandsExitEnd - phaseC.bandsExitStart,
                ease: 'power1.out',
              },
              phaseC.bandsExitStart
            );
          }

          if (lockupEl) {
            tl.to(
              lockupEl,
              { opacity: 1, duration: 0.02, ease: 'none' },
              phaseC.scriptWipeStart - 0.01
            );
          }

          if (exitCfg.signatureMorph) {
            if (scriptSvg) {
              tl.to(
                scriptSvg,
                {
                  clipPath: 'inset(0% 0% 0% 0%)',
                  duration: phaseC.scriptWipeEnd - phaseC.scriptWipeStart,
                  ease: 'power2.inOut',
                },
                phaseC.scriptWipeStart
              ).to(
                scriptSvg,
                {
                  opacity: 0,
                  filter: `drop-shadow(0 0 12px rgba(200, 255, 46, 0.35)) blur(${phaseC.morphBlurPx}px)`,
                  duration: 0.14,
                  ease: 'power2.inOut',
                },
                phaseC.morphStart
              );
            }

            if (realSig) {
              tl.to(
                realSig,
                {
                  opacity: 1,
                  filter: 'blur(0px)',
                  duration: 0.16,
                  ease: 'power2.inOut',
                },
                phaseC.morphStart + 0.02
              );
            }

            if (sigStage) {
              tl.to(
                sigStage,
                {
                  scale: phaseC.sigFinalScale,
                  duration: phaseC.morphEnd - phaseC.morphStart,
                  ease: 'power2.inOut',
                },
                phaseC.morphStart
              );
            }
          } else if (realSig) {
            tl.to(
              realSig,
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: phaseC.scriptWipeEnd - phaseC.scriptWipeStart,
                ease: 'power2.inOut',
              },
              phaseC.scriptWipeStart
            );
          }

          if (lockupWord) {
            tl.to(
              lockupWord,
              {
                y: 0,
                opacity: 1,
                duration: phaseC.wordRevealEnd - phaseC.wordRevealStart,
                ease: 'power3.out',
              },
              phaseC.wordRevealStart
            );
          }

          // Hold 0.88 -> 0.94, then hand off 0.94 -> 1.00 without blanking out
          const handoffDur = phaseC.handoffEnd - phaseC.handoffStart;
          if (lockupInner) {
            tl.to(
              lockupInner,
              {
                y: phaseC.handoffY,
                opacity: phaseC.handoffOpacity ?? 0.75,
                duration: handoffDur,
                ease: 'power2.inOut',
              },
              phaseC.handoffStart
            );
          }

          tl.fromTo(
            aboutEl,
            { y: 12 },
            { y: 0, duration: handoffDur, ease: 'power2.out' },
            phaseC.handoffStart
          );

          // Smooth post-unpin handoff: anchor & dissolve the lockup cleanly as #about slides up over #home
          const lockupHandoffTween = lockupEl
            ? gsap.fromTo(
                lockupEl,
                { y: '0vh', scale: 1, opacity: 1 },
                {
                  y: isMobileLayout ? '24vh' : '38vh',
                  scale: 0.9,
                  opacity: 0,
                  ease: 'none',
                  immediateRender: false,
                  scrollTrigger: {
                    trigger: aboutEl,
                    start: isMobileLayout ? 'top 60%' : 'top bottom',
                    end: 'top top',
                    scrub: true,
                    refreshPriority: 8,
                    invalidateOnRefresh: true,
                  },
                }
              )
            : null;

          // Ensure exact 1.00 duration anchor
          tl.set({}, {}, 1.0);

          // Continuous slow drift + Lenis velocity boost on inner band tracks (cached widths, zero DOM reflow)
          let currentProgress = 0;
          let stVelocity = 0;
          let drift1 = 0;
          let drift2 = 0;
          let lastTickMs = performance.now();
          let phrase1W = bandTrack1?.firstElementChild?.offsetWidth || 600;
          let phrase2W = bandTrack2?.firstElementChild?.offsetWidth || 600;
          const setBandX1 = bandTrack1 ? gsap.quickSetter(bandTrack1, 'x', 'px') : null;
          const setBandX2 = bandTrack2 ? gsap.quickSetter(bandTrack2, 'x', 'px') : null;

          const measureBandWidths = () => {
            if (bandTrack1?.firstElementChild) phrase1W = bandTrack1.firstElementChild.offsetWidth || 600;
            if (bandTrack2?.firstElementChild) phrase2W = bandTrack2.firstElementChild.offsetWidth || 600;
          };
          ScrollTrigger.addEventListener('refresh', measureBandWidths);

          const onBandTicker = () => {
            const nowMs = performance.now();
            const dt = Math.min(0.05, Math.max(0.001, (nowMs - lastTickMs) / 1000));
            lastTickMs = nowMs;

            if (currentProgress < phaseB.start - 0.02 || currentProgress > phaseC.bandsExitEnd + 0.02) {
              return;
            }
            if (!setBandX1 || !setBandX2) return;

            const lenis = getLenisInstance();
            const lenisVel = lenis ? Math.abs(lenis.velocity) : Math.abs(stVelocity) / 140;
            const speed = phaseB.idleDriftSpeed + lenisVel * phaseB.velocityBoostFactor;

            drift1 = ((drift1 + speed * dt) % phrase1W) - phrase1W;
            drift2 = ((drift2 - speed * dt) % phrase2W);
            if (drift2 > 0) drift2 -= phrase2W;

            setBandX1(drift1);
            setBandX2(drift2);
          };

          gsap.ticker.add(onBandTicker);

          let revealedNext = false;
          let appliedBodyDark = false;

          const syncStateFromProgress = (p, vel = 0) => {
            currentProgress = p;
            stVelocity = vel;
            tl.progress(p);

            const shouldBeBodyDark = p >= phaseA.bgEnd;
            if (shouldBeBodyDark !== appliedBodyDark) {
              appliedBodyDark = shouldBeBodyDark;
              applyThemeTokens(shouldBeBodyDark ? 'dark' : 'light', { immediate: true });
            }

            const pointerDisabled = p > exitCfg.pointerDisableProgress;
            heroEl.dataset.exitActive = pointerDisabled ? '1' : '0';
            if (cardEl) {
              cardEl.style.pointerEvents = pointerDisabled ? 'none' : '';
            }
            setHeroSwapPaused(pointerDisabled);
            setHeroPanelActive(p < 0.45);
            setHeaderHeroDark(p >= exitCfg.headerDarkStart);

            // If handwriting font failed to load by the time Phase C starts, fall back cleanly to real signature
            if (exitCfg.signatureMorph && lockupEl && p >= phaseC.cardShrinkStart) {
              const hasFont = scriptFontLoaded || checkScriptFontLoaded();
              lockupEl.classList.toggle('is-no-script-font', !hasFont);
            }

            if (!revealedNext && p >= 0.92) {
              revealedNext = true;
              emitHeroNextPanelReveal();
            } else if (revealedNext && p < 0.4) {
              revealedNext = false;
            }
          };

          const heroExitSt = ScrollTrigger.create({
            id: 'hero-exit-pin',
            trigger: heroEl,
            start: 'top top',
            end: endDistance,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: exitCfg.scrub,
            refreshPriority: 10,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              syncStateFromProgress(self.progress, self.getVelocity());
            },
            onLeave: () => {
              syncStateFromProgress(1, 0);
            },
            onEnterBack: () => {
              syncStateFromProgress(heroExitSt.progress, 0);
            },
            onLeaveBack: () => {
              syncStateFromProgress(0, 0);
              applyThemeTokens('light', { immediate: true });
            },
          });

          const unregisterHeroPin = desktop
            ? registerPinned({
                id: 'home',
                start: () => heroExitSt.start,
                end: () => heroExitSt.end,
                snapPoints: exitCfg.snapStops,
              })
            : () => {};

          return () => {
            ScrollTrigger.removeEventListener('refresh', measureBandWidths);
            unregisterHeroPin();
            lockupHandoffTween?.scrollTrigger?.kill();
            lockupHandoffTween?.kill();
            gsap.ticker.remove(onBandTicker);
            heroExitSt.kill();
            tl.kill();
            delete heroEl.dataset.exitActive;
            gsap.set(aboutEl, { clearProps: 'transform' });
            gsap.set(
              [
                cardEl,
                darkBackdropEl,
                innerEl,
                cardDimEl,
                bandsEl,
                bandRow1,
                bandRow2,
                bandTrack1,
                bandTrack2,
                leftWord,
                rightWord,
                ...chromeEls,
                lockupEl,
                lockupInner,
                sigStage,
                scriptSvg,
                realSig,
                lockupWord,
              ].filter(Boolean),
              { clearProps: 'all' }
            );
          };
        }
      );

      return undefined;
    },
    { scope: pageRef, dependencies: [preloaderDone] }
  );
}
