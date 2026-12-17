import { useRef } from 'react';
import MagneticButton from '../ui/MagneticButton';
import { SOCIAL_LINKS } from '../../config/links';
import { gsap, useGSAP, SplitText, MOTION } from '../../config/motion';

export default function NyxoraSection() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const split = new SplitText('.nyxora-title', { type: 'chars' });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: MOTION.scroll.start,
            once: true,
          },
        });

        tl.from('.nyxora-overlay', {
          opacity: 0.25,
          duration: MOTION.duration.slow,
          ease: MOTION.ease.inOut,
          clearProps: 'opacity',
        })
          .from(
            '.nyxora-subtitle',
            {
              opacity: 0,
              y: 16,
              duration: MOTION.duration.base,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.7'
          )
          .from(
            split.chars,
            {
              opacity: 0,
              y: 22,
              duration: MOTION.duration.base,
              stagger: 0.04,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.5'
          )
          .from(
            '.nyxora-desc',
            {
              opacity: 0,
              y: 18,
              duration: MOTION.duration.base,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.4'
          )
          .from(
            '.nyxora-cta',
            {
              opacity: 0,
              y: 16,
              duration: MOTION.duration.base,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.45'
          );

        return () => split.revert();
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="nyxora"
      ref={sectionRef}
      className="bg-parallax"
      style={{
        padding: 'clamp(5rem, 16vh, 10rem) 4vw',
        backgroundColor: 'var(--color-primary)',
        backgroundImage: "url('/assets/nyxora_forest.webp')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: 'var(--color-cloud)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        className="nyxora-overlay"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(to bottom, rgba(38, 59, 43, 0.72) 0%, rgba(38, 59, 43, 0.96) 100%)',
          zIndex: 0,
        }}
      ></div>

      <div
        className="nyxora-content"
        style={{
          position: 'relative',
          zIndex: 2,
          maxWidth: '800px',
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}
      >
        <p
          className="nyxora-subtitle"
          style={{
            fontFamily: 'var(--font-primary)',
            fontSize: '0.88rem',
            textTransform: 'uppercase',
            letterSpacing: '3px',
            color: 'var(--color-warm-sunlight)',
            marginBottom: '1.75rem',
            fontWeight: 600,
          }}
        >
          BUILDING SOMETHING OF MY OWN
        </p>

        <h2
          className="nyxora-title"
          style={{
            fontFamily: 'var(--font-secondary)',
            fontSize: 'clamp(3rem, 6vw, 5rem)',
            fontWeight: 600,
            color: 'var(--color-cloud)',
            marginBottom: '1.75rem',
            lineHeight: 1,
          }}
        >
          NYXORA
        </h2>

        <p
          className="nyxora-desc"
          style={{
            fontFamily: 'var(--font-primary)',
            fontSize: '1.08rem',
            lineHeight: 1.8,
            opacity: 0.92,
            maxWidth: '600px',
            margin: '0 auto 2.5rem',
            color: 'var(--color-soft-sky)',
          }}
        >
          A digital agency focused on building next-generation web applications, immersive
          experiences, and scalable software solutions. Merging aesthetics with powerful engineering.
        </p>

        <MagneticButton
          className="nyxora-cta"
          onClick={() => window.open(SOCIAL_LINKS.nyxora, '_blank', 'noopener,noreferrer')}
          style={{
            backgroundColor: 'transparent',
            border: '1px solid var(--color-warm-sunlight)',
            color: 'var(--color-warm-sunlight)',
            padding: '12px 32px',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            fontSize: '0.85rem',
            borderRadius: '30px',
          }}
        >
          Discover Nyxora
        </MagneticButton>
      </div>
    </section>
  );
}
