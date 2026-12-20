import { useRef } from 'react';
import { usePanelReveal } from '../../hooks/usePanelReveal';

const EDUCATION = [
  {
    degree: 'B.E. Computer Science Engineering',
    institution: 'Velammal Engineering College',
    year: 'Expected Graduation: 2027',
  },
];

const CERTIFICATIONS = [
  { title: 'Full Stack Development', issuer: 'NoviTech R&D' },
  { title: 'MERN Stack Internship', issuer: 'Maincrafts Technology' },
  { title: 'Applied Data Science Using Python', issuer: 'Inspire Softech Solutions' },
];

export default function Certifications() {
  const panelRef = useRef(null);
  usePanelReveal(panelRef, { parallax: false });

  return (
    <section
      ref={panelRef}
      id="education"
      className="panel"
      data-panel="education"
      data-label="Credentials"
      data-theme="forest"
    >
      <div className="panel-inner">
        <p className="panel-eyebrow panel-fade">Background</p>
        <h2 className="panel-heading" style={{ marginBottom: 'clamp(2rem, 4vw, 3.5rem)' }}>
          EDUCATION &amp; CERTIFICATIONS
        </h2>

        <div className="credentials-grid">
          <div className="panel-fade">
            <h3
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 'var(--text-xs)',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--color-secondary)',
                paddingBottom: '0.85rem',
                marginBottom: '1.75rem',
                borderBottom: '1px solid var(--color-grass)',
              }}
            >
              Education
            </h3>
            {EDUCATION.map((edu, idx) => (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <p style={{ fontSize: 'var(--text-lg)', fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--color-primary)' }}>
                  {edu.degree}
                </p>
                <p style={{ color: 'var(--color-secondary)', fontWeight: 500 }}>{edu.institution}</p>
                <p style={{ fontSize: 'var(--text-sm)', fontStyle: 'italic', opacity: 0.78 }}>{edu.year}</p>
              </div>
            ))}
          </div>

          <div className="panel-fade">
            <h3
              style={{
                fontFamily: 'var(--font-body)',
                fontSize: 'var(--text-xs)',
                fontWeight: 700,
                letterSpacing: '0.18em',
                textTransform: 'uppercase',
                color: 'var(--color-secondary)',
                paddingBottom: '0.85rem',
                marginBottom: '1.75rem',
                borderBottom: '1px solid var(--color-grass)',
              }}
            >
              Certifications
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {CERTIFICATIONS.map((cert, idx) => (
                <div key={idx}>
                  <p style={{ fontSize: 'var(--text-lg)', fontFamily: 'var(--font-display)', fontWeight: 600, color: 'var(--color-primary)' }}>
                    {cert.title}
                  </p>
                  <p style={{ fontSize: 'var(--text-sm)', color: 'var(--color-secondary)' }}>{cert.issuer}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
