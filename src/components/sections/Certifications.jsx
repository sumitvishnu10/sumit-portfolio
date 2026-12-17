import { useRef } from 'react';
import { gsap, useGSAP, MOTION } from '../../config/motion';

const EDUCATION = [
  {
    degree: 'B.E. Computer Science Engineering',
    institution: 'Velammal Engineering College',
    year: 'Expected Graduation: 2027',
  },
];

const CERTIFICATIONS = [
  {
    title: 'Full Stack Development',
    issuer: 'NoviTech R&D',
  },
  {
    title: 'MERN Stack Internship',
    issuer: 'Maincrafts Technology',
  },
  {
    title: 'Applied Data Science Using Python',
    issuer: 'Inspire Softech Solutions',
  },
];

export default function Certifications() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        gsap.from('.credential-col', {
          opacity: 0,
          y: 26,
          duration: MOTION.duration.base,
          stagger: MOTION.stagger.cards,
          ease: MOTION.ease.out,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: MOTION.scroll.start,
            once: true,
          },
        });

        gsap.from('.credential-item', {
          opacity: 0,
          y: 16,
          duration: 0.5,
          stagger: MOTION.stagger.items,
          ease: MOTION.ease.gentle,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: MOTION.scroll.start,
            once: true,
          },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="education"
      ref={sectionRef}
      style={{
        padding: 'clamp(4rem, 12vh, 8rem) 4vw',
        backgroundColor: 'var(--color-bg)',
        color: 'var(--color-text)',
      }}
    >
      <div
        style={{
          maxWidth: '1200px',
          margin: '0 auto',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 'clamp(2.5rem, 6vw, 6rem)',
        }}
      >
        <div className="credential-col">
          <h2
            style={{
              fontFamily: 'var(--font-secondary)',
              fontSize: 'clamp(1.75rem, 3vw, 2.25rem)',
              letterSpacing: '2px',
              color: 'var(--color-primary)',
              marginBottom: '2.5rem',
              borderBottom: '1px solid var(--color-grass)',
              paddingBottom: '1rem',
            }}
          >
            EDUCATION
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            {EDUCATION.map((edu, idx) => (
              <div key={idx} className="credential-item">
                <h3
                  style={{
                    fontFamily: 'var(--font-primary)',
                    fontSize: '1.2rem',
                    fontWeight: 600,
                    color: 'var(--color-primary)',
                    marginBottom: '0.5rem',
                  }}
                >
                  {edu.degree}
                </h3>
                <p
                  style={{
                    fontFamily: 'var(--font-primary)',
                    fontSize: '1rem',
                    color: 'var(--color-secondary)',
                    marginBottom: '0.5rem',
                  }}
                >
                  {edu.institution}
                </p>
                <p
                  style={{
                    fontFamily: 'var(--font-primary)',
                    fontSize: '0.9rem',
                    color: 'var(--color-text)',
                    opacity: 0.78,
                    fontStyle: 'italic',
                  }}
                >
                  {edu.year}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="credential-col">
          <h2
            style={{
              fontFamily: 'var(--font-secondary)',
              fontSize: 'clamp(1.75rem, 3vw, 2.25rem)',
              letterSpacing: '2px',
              color: 'var(--color-primary)',
              marginBottom: '2.5rem',
              borderBottom: '1px solid var(--color-grass)',
              paddingBottom: '1rem',
            }}
          >
            CERTIFICATIONS
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {CERTIFICATIONS.map((cert, idx) => (
              <div key={idx} className="credential-item">
                <h3
                  style={{
                    fontFamily: 'var(--font-primary)',
                    fontSize: '1.1rem',
                    fontWeight: 600,
                    color: 'var(--color-primary)',
                    marginBottom: '0.25rem',
                  }}
                >
                  {cert.title}
                </h3>
                <p
                  style={{
                    fontFamily: 'var(--font-primary)',
                    fontSize: '0.95rem',
                    color: 'var(--color-secondary)',
                  }}
                >
                  {cert.issuer}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
