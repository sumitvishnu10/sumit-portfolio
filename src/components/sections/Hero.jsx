import { useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import { gsap, useGSAP, SplitText, MOTION, isFxForced, getQuery } from '../../config/motion';
import { goToPanel, subscribeHeroSwapPaused } from '../../config/heroSnap';
import { useMagnetic } from '../../hooks/useMagnetic';
import { PROFILE } from '../../data/profile';
import RollingText from '../ui/RollingText';
import Signature from '../ui/Signature';
import HeroBlobs from '../ui/HeroBlobs';
import Panel from '../ui/Panel';
import HeroSwap from './HeroSwap';

const TAGLINE = 'make it fast, make it beautiful, make it work.';

export default function Hero({ preloaderDone = true }) {
  const heroRef = useRef(null);

  useMagnetic(heroRef, '[data-magnetic]', [preloaderDone]);

  useGSAP(
    () => {
      if (!preloaderDone) return;
      const heroEl = heroRef.current;
      if (!heroEl) return;

      const fxForced = isFxForced();
      const allowQuery = fxForced ? '(min-width: 0px)' : MOTION.queries.allowMotion;
      const desktopQuery = fxForced ? '(min-width: 1024px)' : MOTION.queries.desktop;

      const mm = gsap.matchMedia();

      // Entrance & tagline strip (no floating chips blocking figure)
      mm.add(allowQuery, () => {
        const split = new SplitText('.hero-word-text', { type: 'words,chars', mask: 'words' });
        const tl = gsap.timeline();

        gsap.set(split.chars, { transformPerspective: 900 });
        gsap.set('.hero-sign-anim', { clipPath: 'inset(0% 100% 0% 0%)', rotation: -6, y: 10 });

        let signFloatTween = null;

        tl.from(split.chars, {
          yPercent: 120,
          rotationX: -60,
          opacity: 0,
          duration: MOTION.hero.wordmarkDuration,
          stagger: MOTION.hero.charStagger,
          ease: MOTION.ease.expo,
          clearProps: 'transform,opacity',
          onComplete: () => {
            split.revert();
          },
        })
          .from(
            '.hero-fade',
            {
              y: 20,
              opacity: 0,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.items,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.75'
          )
          .fromTo(
            '.hero-sign-anim',
            {
              clipPath: 'inset(0% 100% 0% 0%)',
              rotation: -6,
              y: 10,
            },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              rotation: 0,
              y: 0,
              duration: MOTION.signature.duration,
              ease: MOTION.signature.ease,
              onComplete: () => {
                signFloatTween = gsap.to('.hero-sign-float', {
                  y: -3,
                  duration: 2,
                  repeat: -1,
                  yoyo: true,
                  ease: 'sine.inOut',
                  startAt: { y: 3 },
                });
              },
            }
          );

        const taglineTween = gsap.to('.hero-tagline-track', {
          xPercent: -50,
          duration: 24,
          repeat: -1,
          ease: 'none',
        });

        const arrowTween = gsap.to('.hero-scroll-arrow', {
          y: 6,
          duration: 1.1,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });

        const badgePulseTween = gsap.fromTo(
          '.hero-badge-pulse',
          { scale: 1, opacity: 1 },
          {
            scale: MOTION.badge.pulseScale,
            opacity: 0,
            duration: MOTION.badge.pulseDuration,
            repeat: -1,
            ease: 'power1.out',
          }
        );

        const unsubHeroPause = subscribeHeroSwapPaused((paused) => {
          if (paused) {
            taglineTween.pause();
            arrowTween.pause();
            badgePulseTween.pause();
            signFloatTween?.pause();
          } else {
            taglineTween.resume();
            arrowTween.resume();
            badgePulseTween.resume();
            signFloatTween?.resume();
          }
        });

        return () => {
          unsubHeroPause();
          taglineTween.kill();
          arrowTween.kill();
          badgePulseTween.kill();
          signFloatTween?.kill();
          split.revert();
        };
      });

      // Subtle desktop mouse parallax on wordmark & signature while at rest on hero
      mm.add(desktopQuery, () => {
        const wordmarkWrap = heroEl.querySelector('.hero-wordmark');
        const sigWrap = heroEl.querySelector('.hero-sign-parallax');
        const wordmarkSpan = MOTION.hero.mouseRangeWordmark * 2;

        const wX = wordmarkWrap ? gsap.quickTo(wordmarkWrap, 'x', { duration: 0.75, ease: 'power2.out' }) : null;
        const wY = wordmarkWrap ? gsap.quickTo(wordmarkWrap, 'y', { duration: 0.75, ease: 'power2.out' }) : null;
        const sX = sigWrap ? gsap.quickTo(sigWrap, 'x', { duration: 0.65, ease: 'power2.out' }) : null;
        const sY = sigWrap ? gsap.quickTo(sigWrap, 'y', { duration: 0.65, ease: 'power2.out' }) : null;

        let rafId = null;
        let ptrX = 0;
        let ptrY = 0;

        const resetParallax = () => {
          wX?.(0);
          wY?.(0);
          sX?.(0);
          sY?.(0);
        };

        const update = () => {
          rafId = null;
          if (heroEl.dataset.exitActive === '1') {
            resetParallax();
            return;
          }
          const rect = heroEl.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const nx = (ptrX - rect.left) / rect.width - 0.5;
          const ny = (ptrY - rect.top) / rect.height - 0.5;

          wX?.(-nx * wordmarkSpan);
          wY?.(-ny * wordmarkSpan);
          sX?.(-nx * wordmarkSpan);
          sY?.(-ny * wordmarkSpan);
        };

        const onPointerMove = (e) => {
          if (heroEl.dataset.exitActive === '1') {
            resetParallax();
            return;
          }
          ptrX = e.clientX;
          ptrY = e.clientY;
          if (!rafId) rafId = requestAnimationFrame(update);
        };

        const onPointerLeave = () => {
          resetParallax();
        };

        heroEl.addEventListener('pointermove', onPointerMove, { passive: true });
        heroEl.addEventListener('pointerleave', onPointerLeave);

        return () => {
          if (rafId) cancelAnimationFrame(rafId);
          heroEl.removeEventListener('pointermove', onPointerMove);
          heroEl.removeEventListener('pointerleave', onPointerLeave);
        };
      });

      if (!fxForced) {
        mm.add(getQuery('reduced'), () => {
          gsap.set('.hero-sign-anim', { clipPath: 'inset(0% 0% 0% 0%)', rotation: 0, y: 0 });
          gsap.from(heroEl.querySelectorAll('.hero-wordmark, .hero-fade'), {
            opacity: 0,
            duration: MOTION.duration.fast,
            ease: MOTION.ease.gentle,
            clearProps: 'opacity',
          });
        });
      }
    },
    { scope: heroRef, dependencies: [preloaderDone] }
  );

  const taglineLoop = Array.from({ length: 8 }, () => TAGLINE);

  return (
    <Panel
      ref={heroRef}
      id="home"
      theme="light"
      bg="topo"
      transitionIn="none"
      label="Hero"
      data-theme-scrub="true"
      className="hero-exit bg-light"
    >
      {/* GPU-composited dark backdrop revealed behind shrinking hero card */}
      <div className="hero-dark-backdrop" aria-hidden="true" />

      {/* Opposing giant condensed text bands BEHIND the card */}
      <div className="bands" aria-hidden="true">
        <div className="hero-band-row hero-band-row--1">
          <div className="hero-band-track hero-band-track--1">
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="hero-band-phrase">
                BUILT AT HOME - SHIPPED TO REAL{' '}
                <span className="hero-band-accent">CLIENTS</span> -{' '}
              </span>
            ))}
          </div>
        </div>

        <div className="hero-band-row hero-band-row--2">
          <div className="hero-band-track hero-band-track--2">
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="hero-band-phrase">
                MAKE IT FAST - MAKE IT{' '}
                <span className="hero-band-accent">BEAUTIFUL</span> - MAKE IT WORK -{' '}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Clipped hero card (full viewport at 0 -> centered 38vw x 62vh rectangle) */}
      <div className="card">
        <div className="hero-inner lando-hero hero-stage">
          <div className="hero-backdrop" aria-hidden="true">
            <div className="hero-topo-layer" />
            {MOTION.toggles.blobs && <HeroBlobs />}
          </div>

          <div className="lando-hero-top">
            <p className="hero-subtitle hero-fade">{PROFILE.headline}</p>
            <div className="hero-top-actions">
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  goToPanel('contact');
                }}
                className="hero-badge hero-fade"
                data-magnetic
              >
                <span className="hero-badge-dot" aria-hidden="true">
                  <span className="hero-badge-pulse" />
                </span>
                <RollingText>{PROFILE.badge}</RollingText>
              </a>
            </div>
          </div>

          <div className="lando-hero-center">
            <div className="hero-name">
              <h1 className="hero-wordmark hero-wordmark--split" aria-label={PROFILE.wordmark}>
                <span className="hero-word hero-word--left">
                  <span className="hero-word-anchor">
                    <span className="hero-word-text">SUMIT</span>
                    <span className="hero-sign" aria-hidden="true">
                      <span className="hero-sign-parallax">
                        <span className="hero-sign-float">
                          <Signature
                            className="hero-sign-anim"
                            size="100%"
                            color="currentColor"
                            animateOn="none"
                            rotateEnd={0}
                          />
                        </span>
                      </span>
                    </span>
                  </span>
                </span>
                <span className="hero-word-gap" aria-hidden="true" />
                <span className="hero-word hero-word--right">
                  <span className="hero-word-text">VISHNU</span>
                </span>
              </h1>
            </div>
          </div>

          <div className="hero-out-group">
            <div className="hero-portrait-stage">
              <div className="hero-fx-scale">
                <HeroSwap preloaderDone={preloaderDone} />
              </div>
            </div>
          </div>

          <div className="lando-hero-bottom">
            <div className="hero-tagline-strip" aria-label="Personal motto">
              <div className="hero-tagline-track">
                {taglineLoop.map((line, i) => (
                  <span key={i} className="hero-tagline-item">
                    <span>{line}</span>
                    <span aria-hidden="true" className="hero-tagline-sep">
                      —
                    </span>
                  </span>
                ))}
              </div>
            </div>

            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                goToPanel('about');
              }}
              className="hero-scroll-cue hero-fade"
              data-magnetic
            >
              <RollingText>Scroll</RollingText>
              <ArrowDown size={15} className="hero-scroll-arrow" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="card-dim" aria-hidden="true" />
      </div>

      {/* Signature reveal & morph lockup */}
      <div className="lockup" aria-hidden="true">
        <div className="lockup-inner">
          <div className="lockup-sig-stage">
            <svg className="lockup-script-svg" viewBox="0 0 700 280" role="presentation">
              <text
                x="50%"
                y="58%"
                textAnchor="middle"
                dominantBaseline="middle"
                className="lockup-script-text"
              >
                Sumit.
              </text>
            </svg>
            <div className="lockup-real-sig">
              <img
                src="/signature/signature.svg"
                alt=""
                className="lockup-real-sig-preload"
              />
              <span className="lockup-real-sig-mask" />
            </div>
          </div>
          <div className="lockup-word">SUMIT</div>
        </div>
      </div>
    </Panel>
  );
}
