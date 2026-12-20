import { useRef } from 'react';
import { usePanelReveal } from '../../hooks/usePanelReveal';

const SKILL_CATEGORIES = [
  {
    title: 'FRONTEND',
    skills: ['React.js', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'GSAP', 'Framer Motion'],
  },
  {
    title: 'BACKEND',
    skills: ['Node.js', 'Express.js', 'REST APIs'],
  },
  {
    title: 'DATABASE',
    skills: ['MongoDB', 'MySQL', 'PostgreSQL'],
  },
  {
    title: 'TOOLS',
    skills: ['Git', 'GitHub', 'Postman', 'Vercel', 'VS Code'],
  },
];

export default function Skills() {
  const panelRef = useRef(null);
  usePanelReveal(panelRef);

  return (
    <section
      ref={panelRef}
      id="skills"
      className="panel"
      data-panel="skills"
      data-label="Skills"
      data-theme="meadow"
    >
      <div className="panel-bg-wrap" aria-hidden="true">
        <img
          src="/assets/skills_meadow.webp"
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
        style={{ backgroundColor: 'rgba(232, 240, 225, 0.86)' }}
      />

      <div className="panel-inner">
        <p className="panel-eyebrow panel-fade">System: Ability Unlocked</p>
        <h2 className="panel-heading" style={{ marginBottom: 'clamp(2rem, 4vw, 3.25rem)' }}>
          FIELD OF EXPERTISE
        </h2>

        <div className="skills-grid">
          {SKILL_CATEGORIES.map((category) => (
            <article key={category.title} className="skill-card panel-fade">
              <h3
                style={{
                  fontFamily: 'var(--font-body)',
                  fontSize: 'var(--text-xs)',
                  fontWeight: 700,
                  letterSpacing: '0.18em',
                  textTransform: 'uppercase',
                  color: 'var(--color-secondary)',
                  marginBottom: '1.25rem',
                }}
              >
                {category.title}
              </h3>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                {category.skills.map((skill) => (
                  <li key={skill} style={{ fontSize: 'var(--text-base)', color: 'var(--color-text)' }}>
                    {skill}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
