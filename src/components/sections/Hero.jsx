import { useRef } from 'react';
import MagneticButton from '../ui/MagneticButton';
import { SOCIAL_LINKS } from '../../config/links';
import { gsap, useGSAP, SplitText, MOTION } from '../../config/motion';

const MARQUEE_ITEMS = [
  'Full-Stack MERN Developer',
  'Founder of NYXORA',
  'React.js & Next.js',
  'Node.js & Express',
  'MongoDB & PostgreSQL',
  'GSAP Motion Craft',
  'Product Engineering',
];

export default function Hero({ onExploreWork }) {
  const panelRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const split = new SplitText('.hero-display-title', { type: 'lines,chars', mask: 'lines' });

        const tl = gsap.timeline();

        tl.fromTo(
          '.intro-curtain',
          { display: 'flex', opacity: 1 },
          {
            opacity: 0,
            duration: 0.7,
            delay: 0.35,
            ease: MOTION.ease.inOut,
            onComplete: () => gsap.set('.intro-curtain', { display: 'none' }),
          }
        )
          .fromTo(
            '.intro-curtain-line',
            { scaleX: 0 },
            { scaleX: 1, duration: 0.35, ease: 'power3.inOut' },
            0
          )
          .from(
            split.chars,
            {
              yPercent: 115,
              opacity: 0,
              duration: MOTION.duration.intro,
              stagger: MOTION.stagger.chars,
              ease: 'power4.out',
              clearProps: 'transform,opacity',
            },
            0.45
          )
          .from(
            '.hero-fade',
            {
              y: 22,
              opacity: 0,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.items,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            0.65
          );

        // Infinite horizontal marquee ticker
        gsap.to('.hero-marquee-track', {
          xPercent: -50,
          duration: 28,
          repeat: -1,
          ease: 'none',
        });

        // Subtle desktop parallax on hero background
        if (window.matchMedia(MOTION.queries.desktopSnap).matches) {
          gsap.fromTo(
            '.panel-bg',
            { yPercent: -4, scale: 1.04 },
            {
              yPercent: 8,
              scale: 1.1,
              ease: 'none',
              scrollTrigger: {
                trigger: panelRef.current,
                start: 'top top',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }

        return () => split.revert();
      });
    },
    { scope: panelRef }
  );

  const marqueeLoop = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <section
      ref={panelRef}
      id="home"
      className="panel hero-panel"
      data-panel="hero"
      data-label="Intro"
      data-theme="forest"
    >
      {/* Preloader Curtain (hidden by default in CSS so content is never blocked if JS fails) */}
      <div className="intro-curtain" aria-hidden="true">
        <div className="intro-curtain-inner">
          <span className="intro-curtain-brand">Sumit Vishnu</span>
          <div className="intro-curtain-line" />
        </div>
      </div>

      <div className="panel-bg-wrap" aria-hidden="true">
        <img
          src="/assets/hero_base.webp"
          alt=""
          className="panel-bg"
          width={1024}
          height={1024}
          decoding="async"
        />
      </div>

      <div
        className="panel-wash"
        aria-hidden="true"
        style={{
          background:
            'linear-gradient(to bottom, rgba(252, 250, 245, 0.35) 0%, rgba(252, 250, 245, 0.55) 55%, rgba(252, 250, 245, 0.8) 100%)',
        }}
      />

      <div className="panel-inner hero-center">
        <p className="panel-eyebrow hero-fade" style={{ color: 'var(--color-primary)' }}>
          Full-Stack Developer
        </p>

        <h1 className="hero-display-title">Sumit Vishnu</h1>

        <p
          className="hero-fade"
          style={{
            maxWidth: '580px',
            margin: '0 auto 2.25rem',
            fontSize: 'var(--text-base)',
            color: 'var(--color-text)',
          }}
        >
          Building digital experiences that feel alive. Focused on modern web applications, startup
          products, and immersive digital experiences.
        </p>

        <div
          className="hero-fade"
          style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}
        >
          <MagneticButton
            onClick={() => (onExploreWork ? onExploreWork() : document.getElementById('projects')?.scrollIntoView())}
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-cloud)',
              minHeight: '46px',
            }}
          >
            Explore My Work
          </MagneticButton>
          <MagneticButton
            onClick={() => window.open(SOCIAL_LINKS.linkedin, '_blank', 'noopener,noreferrer')}
            style={{
              backgroundColor: 'rgba(252, 250, 245, 0.65)',
              border: '1px solid var(--color-primary)',
              color: 'var(--color-primary)',
              minHeight: '46px',
            }}
          >
            Let&apos;s Connect
          </MagneticButton>
        </div>
      </div>

      {/* Infinite Marquee Strip */}
      <div className="hero-marquee" aria-label="Roles and core technologies">
        <div className="hero-marquee-track">
          {marqueeLoop.map((item, idx) => (
            <span key={idx} className="hero-marquee-item">
              <span>{item}</span>
              <span aria-hidden="true" style={{ color: 'var(--color-earth)' }}>
                •
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
