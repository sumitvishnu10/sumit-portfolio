import { useRef } from 'react';
import { usePanelReveal } from '../../hooks/usePanelReveal';

const EXPERIENCES = [
  {
    index: '01',
    title: 'Founder & Full-Stack Developer',
    company: 'NYXORA',
    desc: 'Building innovative hardware-software solutions.',
  },
  {
    index: '02',
    title: 'Freelance / Full-Stack Developer',
    company: 'Celebrate',
    desc: 'Delivered bespoke web projects for various clients.',
  },
  {
    index: '03',
    title: 'Startup Hackathon / Full-Stack + IoT Integration',
    company: 'CHITTI 4.0',
    desc: 'An advanced IoT based system integrating hardware components with a scalable MERN backend.',
  },
];

export default function Experience() {
  const panelRef = useRef(null);
  usePanelReveal(panelRef);

  return (
    <section
      ref={panelRef}
      id="experience"
      className="panel"
      data-panel="experience"
      data-label="Experience"
      data-theme="twilight"
    >
      <div className="panel-bg-wrap" aria-hidden="true">
        <img
          src="/assets/experience_road.webp"
          alt=""
          className="panel-bg"
          width={1024}
          height={1024}
          loading="lazy"
          decoding="async"
        />
      </div>

      <div
        className="panel-wash"
        aria-hidden="true"
        style={{ backgroundColor: 'rgba(225, 224, 234, 0.84)' }}
      />

      <div className="panel-inner">
        <p className="panel-eyebrow panel-fade">Milestones</p>
        <h2 className="panel-heading" style={{ marginBottom: 'clamp(2rem, 4vw, 3.25rem)' }}>
          THE JOURNEY SO FAR
        </h2>

        <div className="experience-grid">
          {EXPERIENCES.map((exp) => (
            <article key={exp.company} className="experience-card panel-fade">
              <span
                style={{
                  fontFamily: 'var(--font-display)',
                  fontStyle: 'italic',
                  fontSize: '1.5rem',
                  color: 'var(--color-earth)',
                  fontWeight: 600,
                }}
              >
                {exp.index}
              </span>
              <h3 style={{ fontSize: 'var(--text-xl)', color: 'var(--color-primary)' }}>
                {exp.company}
              </h3>
              <h4
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  color: 'var(--color-secondary)',
                }}
              >
                {exp.title}
              </h4>
              <p style={{ fontSize: 'var(--text-sm)', lineHeight: 1.65, opacity: 0.88 }}>
                {exp.desc}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
