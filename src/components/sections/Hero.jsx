import { useRef } from 'react';
import { ArrowDown } from 'lucide-react';
import { gsap, useGSAP, SplitText, MOTION, isFxForced } from '../../config/motion';
import { goToPanel } from '../../config/heroSnap';
import { useMagnetic } from '../../hooks/useMagnetic';
import { PROFILE } from '../../data/profile';
import RollingText from '../ui/RollingText';
import Signature from '../ui/Signature';
import HeroBlobs from '../ui/HeroBlobs';
import HeroSwap from './HeroSwap';

const TAGLINE = 'make it fast, make it beautiful, make it work.';
const OUT_BAND_TEXT =
  'BUILT AT HOME — SHIPPED TO REAL CLIENTS — MAKE IT FAST, MAKE IT BEAUTIFUL, MAKE IT WORK — ';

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
        const split = new SplitText('.hero-wordmark', { type: 'words,chars', mask: 'words' });
        const tl = gsap.timeline();

        gsap.set(split.chars, { transformPerspective: 900 });
        gsap.set('.hero-sign-anim', { clipPath: 'inset(0% 100% 0% 0%)', rotation: -6, y: 10 });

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
                gsap.to('.hero-sign-float', {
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

        gsap.to('.hero-scroll-arrow', {
          y: 6,
          duration: 1.1,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });

        gsap.fromTo(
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

        return () => {
          taglineTween.kill();
          split.revert();
        };
      });

      // Subtle desktop mouse parallax on wordmark & signature only when blobs/parallax enabled
      mm.add(desktopQuery, () => {
        const wordmarkWrap = heroEl.querySelector('.hero-wordmark');
        const sigWrap = heroEl.querySelector('.hero-sign-parallax');
        const wordmarkSpan = MOTION.hero.mouseRangeWordmark * 2;

        const wX = wordmarkWrap ? gsap.quickTo(wordmarkWrap, 'x', { duration: 0.55, ease: MOTION.ease.out }) : null;
        const wY = wordmarkWrap ? gsap.quickTo(wordmarkWrap, 'y', { duration: 0.55, ease: MOTION.ease.out }) : null;
        const sX = sigWrap ? gsap.quickTo(sigWrap, 'x', { duration: 0.45, ease: MOTION.ease.out }) : null;
        const sY = sigWrap ? gsap.quickTo(sigWrap, 'y', { duration: 0.45, ease: MOTION.ease.out }) : null;

        let rafId = null;
        let ptrX = 0;
        let ptrY = 0;

        const update = () => {
          rafId = null;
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
          ptrX = e.clientX;
          ptrY = e.clientY;
          if (!rafId) rafId = requestAnimationFrame(update);
        };

        const onPointerLeave = () => {
          wX?.(0);
          wY?.(0);
          sX?.(0);
          sY?.(0);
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
        mm.add(MOTION.queries.reduced, () => {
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
    <section ref={heroRef} id="home" className="lando-hero hero-stage">
      {/* Layer 1: Flat #F2F3EB with faint contour lines; blobs disabled via MOTION.toggles.blobs */}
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
          <h1 className="hero-wordmark">{PROFILE.wordmark}</h1>
          <div className="hero-sign">
            <div className="hero-sign-parallax">
              <div className="hero-sign-float">
                <Signature
                  className="hero-sign-anim"
                  size="100%"
                  color="currentColor"
                  animateOn="none"
                  rotateEnd={0}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hero figure stage + snap-out card wrapper */}
      <div className="hero-out-group">
        <div className="hero-out-band hero-out-band--behind" aria-hidden="true">
          <div className="hero-out-band-track hero-out-band-track--behind">
            <span>{OUT_BAND_TEXT}</span>
            <span>{OUT_BAND_TEXT}</span>
          </div>
        </div>

        <div className="hero-portrait-stage">
          <div className="hero-fx-scale">
            <HeroSwap preloaderDone={preloaderDone} />
          </div>
        </div>

        <div className="hero-out-band hero-out-band--front" aria-hidden="true">
          <div className="hero-out-band-track hero-out-band-track--front">
            <span>{OUT_BAND_TEXT}</span>
            <span>{OUT_BAND_TEXT}</span>
          </div>
        </div>

        <div className="hero-out-signature" aria-hidden="true">
          <Signature
            className="hero-out-signature-svg"
            size="100%"
            color="var(--color-accent)"
            animateOn="none"
            rotateEnd={-12}
          />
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
    </section>
  );
}
