import { useRef } from 'react';
import MagneticButton from '../ui/MagneticButton';
import { SOCIAL_LINKS } from '../../config/links';
import { gsap, useGSAP, SplitText, MOTION } from '../../config/motion';

export default function Hero() {
  const heroRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const split = new SplitText('.hero-main-title', { type: 'lines,words' });
        const tl = gsap.timeline();

        tl.fromTo(
          '.intro-overlay',
          { display: 'flex', opacity: 0.92 },
          {
            opacity: 0,
            duration: 1.05,
            ease: MOTION.ease.inOut,
            onComplete: () => gsap.set('.intro-overlay', { display: 'none' }),
          }
        )
          .fromTo(
            '.energy-line',
            { scaleX: 0, opacity: 1, transformOrigin: 'left center' },
            { scaleX: 1, duration: 0.55, ease: 'power4.inOut' },
            0
          )
          .to('.energy-line', { opacity: 0, y: -32, duration: 0.35, ease: MOTION.ease.out }, 0.45)
          .from(
            '.hero-sky',
            { scale: 1.08, opacity: 0.7, duration: 1.2, ease: MOTION.ease.gentle, clearProps: 'transform,opacity' },
            0.15
          )
          .from(
            split.words,
            {
              opacity: 0,
              y: 24,
              duration: MOTION.duration.heroIntro,
              stagger: MOTION.stagger.words,
              ease: 'power4.out',
              clearProps: 'transform,opacity',
            },
            0.35
          )
          .from(
            '.hero-content-elem',
            {
              opacity: 0,
              y: 18,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.items,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            0.55
          );

        gsap.to('.wind-wave', {
          x: '100vw',
          opacity: 0.05,
          duration: 8,
          repeat: -1,
          ease: 'none',
          delay: 1.5,
        });

        gsap.fromTo(
          '.hero-sun',
          { opacity: 0.12 },
          { opacity: 0.18, duration: 9, repeat: -1, yoyo: true, ease: MOTION.ease.sine }
        );

        gsap.to('.hero-foreground', {
          y: -36,
          opacity: 0,
          scale: 0.98,
          ease: 'power1.inOut',
          scrollTrigger: { trigger: heroRef.current, start: 'top top', end: '55% top', scrub: 1 },
        });

        gsap.to('.hero-sun-wrapper', {
          opacity: 0,
          ease: 'none',
          scrollTrigger: { trigger: heroRef.current, start: 'top top', end: '50% top', scrub: 1 },
        });

        return () => split.revert();
      });

      mm.add(`${MOTION.queries.desktop} and ${MOTION.queries.allowMotion}`, () => {
        gsap.to('.hero-landscape-container', {
          scale: 1.05,
          ease: 'none',
          scrollTrigger: { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: 1 },
        });

        gsap.to('.hero-sky', {
          yPercent: 22,
          ease: 'none',
          scrollTrigger: { trigger: heroRef.current, start: 'top top', end: 'bottom top', scrub: 1 },
        });
      });
    },
    { scope: heroRef }
  );

  return (
    <section
      className="hero"
      id="home"
      ref={heroRef}
      style={{
        position: 'relative',
        minHeight: '100vh',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        backgroundColor: '#1E2A22',
        padding: '6rem 0 4rem',
      }}
    >
      {/* Intro Overlay (defaults hidden so content is never blocked if JS fails) */}
      <div
        className="intro-overlay"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 100,
          pointerEvents: 'none',
          display: 'none',
          alignItems: 'center',
          backgroundColor: '#0f1612',
        }}
      >
        <div
          className="energy-line"
          style={{
            height: '1px',
            width: '100%',
            backgroundColor: 'var(--color-cloud)',
            boxShadow: '0 0 10px var(--color-warm-sunlight)',
          }}
        ></div>
      </div>

      <div
        className="hero-landscape-container"
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, zIndex: 0, overflow: 'hidden' }}
      >
        <div
          className="layer hero-sky"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: "url('/assets/hero_base.webp')",
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            zIndex: 1,
          }}
        ></div>

        <div
          className="wind-wave"
          style={{
            position: 'absolute',
            top: '50%',
            left: '-20%',
            width: '30%',
            height: '50%',
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent)',
            transform: 'skewX(-20deg)',
            pointerEvents: 'none',
            opacity: 0,
            zIndex: 9,
          }}
        ></div>

        <div
          className="layer hero-sun-wrapper"
          style={{ position: 'absolute', inset: 0, zIndex: 10, pointerEvents: 'none' }}
        >
          <div
            className="layer hero-sun"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              opacity: 0.14,
              background:
                'radial-gradient(circle at 35% 20%, rgba(244, 215, 154, 1) 0%, rgba(244, 215, 154, 0.4) 30%, rgba(244, 215, 154, 0.1) 60%, transparent 80%)',
            }}
          ></div>
        </div>
      </div>

      {/* Foreground Content */}
      <div
        className="hero-foreground"
        style={{
          position: 'relative',
          zIndex: 10,
          textAlign: 'center',
          color: 'var(--color-text)',
          padding: '0 4vw',
          marginTop: '-2vh',
        }}
      >
        <p
          className="hero-content-elem"
          style={{
            fontFamily: 'var(--font-primary)',
            fontSize: 'clamp(0.85rem, 1.8vw, 1.2rem)',
            textTransform: 'uppercase',
            letterSpacing: '4px',
            fontWeight: 600,
            color: 'var(--color-primary)',
            marginBottom: '1rem',
          }}
        >
          Full-Stack Developer
        </p>

        <h1
          className="hero-main-title"
          style={{
            fontFamily: 'var(--font-secondary)',
            fontStyle: 'italic',
            fontSize: 'clamp(3.25rem, 10vw, 8rem)',
            fontWeight: 500,
            letterSpacing: '2px',
            lineHeight: 1,
            color: 'var(--color-primary)',
            maxWidth: '1200px',
            margin: '0 auto 1.5rem',
            textTransform: 'capitalize',
          }}
        >
          Sumit Vishnu
        </h1>

        <p
          className="hero-content-elem"
          style={{
            fontFamily: 'var(--font-primary)',
            fontSize: 'clamp(0.95rem, 1.5vw, 1.1rem)',
            maxWidth: '600px',
            margin: '0 auto 2.5rem',
            color: 'var(--color-text)',
            opacity: 0.85,
            lineHeight: 1.6,
          }}
        >
          Building digital experiences that feel alive. Focused on modern web applications, startup
          products, and immersive digital experiences.
        </p>

        <div
          className="hero-content-elem"
          style={{
            display: 'flex',
            gap: '1rem',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}
        >
          <MagneticButton
            onClick={() => document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth' })}
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-cloud)',
              padding: '14px 32px',
              borderRadius: '50px',
              fontSize: '0.85rem',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              border: 'none',
            }}
          >
            Explore My Work
          </MagneticButton>
          <MagneticButton
            onClick={() => window.open(SOCIAL_LINKS.linkedin, '_blank', 'noopener,noreferrer')}
            style={{
              backgroundColor: 'transparent',
              border: '1px solid var(--color-primary)',
              color: 'var(--color-primary)',
              padding: '14px 32px',
              borderRadius: '50px',
              fontSize: '0.85rem',
              textTransform: 'uppercase',
              letterSpacing: '1px',
            }}
          >
            Let&apos;s Connect
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
