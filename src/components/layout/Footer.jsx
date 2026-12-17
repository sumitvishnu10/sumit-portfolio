import { useRef } from 'react';
import { SOCIAL_LINKS } from '../../config/links';
import { gsap, useGSAP, MOTION } from '../../config/motion';

export default function Footer() {
  const footerRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION.queries.allowMotion, () => {
        gsap.from('.footer-item', {
          opacity: 0,
          y: 28,
          duration: MOTION.duration.base,
          stagger: MOTION.stagger.items,
          ease: MOTION.ease.out,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: footerRef.current,
            start: 'top 90%',
            once: true,
          },
        });
      });
    },
    { scope: footerRef }
  );

  return (
    <footer
      ref={footerRef}
      style={{
        padding: '8vh 4vw 4vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'var(--color-primary)',
        color: 'var(--color-cloud)',
        textAlign: 'center',
        gap: '2.5rem',
        overflow: 'hidden',
      }}
    >
      <div
        className="footer-item"
        style={{
          fontFamily: 'var(--font-secondary)',
          fontSize: 'clamp(1.75rem, 4vw, 3rem)',
          fontWeight: 400,
          fontStyle: 'italic',
          opacity: 0.92,
        }}
      >
        &ldquo;Every journey starts somewhere.&rdquo;
      </div>

      <div
        className="footer-item"
        style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem' }}
      >
        <p
          style={{
            fontFamily: 'var(--font-primary)',
            fontSize: '1.15rem',
            fontWeight: 600,
            letterSpacing: '2px',
            textTransform: 'uppercase',
            color: 'var(--color-warm-sunlight)',
          }}
        >
          SUMIT VISHNU M
        </p>
        <p
          style={{
            fontSize: '0.9rem',
            letterSpacing: '1px',
            opacity: 0.85,
            textTransform: 'uppercase',
          }}
        >
          Full-Stack Developer
        </p>
      </div>

      <div
        className="footer-item"
        style={{ display: 'flex', gap: '2rem', marginTop: '0.5rem', flexWrap: 'wrap', justifyContent: 'center' }}
      >
        <a
          href={SOCIAL_LINKS.github}
          target="_blank"
          rel="noopener noreferrer"
          className="clickable interactive-link"
          style={{
            fontSize: '0.85rem',
            color: 'inherit',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            opacity: 0.85,
          }}
        >
          GitHub
        </a>
        <a
          href={SOCIAL_LINKS.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="clickable interactive-link"
          style={{
            fontSize: '0.85rem',
            color: 'inherit',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            opacity: 0.85,
          }}
        >
          LinkedIn
        </a>
        <a
          href={SOCIAL_LINKS.email}
          className="clickable interactive-link"
          style={{
            fontSize: '0.85rem',
            color: 'inherit',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            opacity: 0.85,
          }}
        >
          Email
        </a>
        <a
          href={SOCIAL_LINKS.resume}
          target="_blank"
          rel="noopener noreferrer"
          className="clickable interactive-link"
          style={{
            fontSize: '0.85rem',
            color: 'inherit',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            opacity: 0.85,
          }}
        >
          Resume
        </a>
      </div>

      <div className="footer-item" style={{ fontSize: '0.78rem', opacity: 0.65, marginTop: '1rem' }}>
        © 2026 Sumit Vishnu M
      </div>
    </footer>
  );
}
