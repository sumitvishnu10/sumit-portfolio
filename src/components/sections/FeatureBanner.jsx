import { useRef } from 'react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import MediaSlot from '../ui/MediaSlot';
import { EXPERIENCE } from '../../data/experience';
import { FEATURED_PROJECTS } from '../../data/projects';
import { SOCIAL_LINKS } from '../../config/links';
import { useSplitText } from '../../hooks/useSplitText';
import { useMagnetic } from '../../hooks/useMagnetic';
import { useExperienceScroll } from '../../hooks/scroll/useExperienceScroll';
import RollingText from '../ui/RollingText';

const COLLAGE_LAYOUT = [
  { aspectRatio: '4 / 5', tone: 'meadow', flyX: -80, flyY: -40, rot: -4, floatDur: 3.4 },
  { aspectRatio: '1 / 1', tone: 'lime', flyX: 80, flyY: -60, rot: 3.5, floatDur: 4.1 },
  { aspectRatio: '4 / 5', tone: 'sunset', flyX: -70, flyY: 55, rot: -4.5, floatDur: 3.8 },
  { aspectRatio: '3 / 4', tone: 'twilight', flyX: 80, flyY: 45, rot: 4, floatDur: 4.5 },
  { aspectRatio: '1 / 1', tone: 'forest', flyX: 0, flyY: 80, rot: -2.5, floatDur: 3.6 },
];

const COLLAGE_SLOTS = FEATURED_PROJECTS.slice(0, 5).map((project, index) => {
  const layout = COLLAGE_LAYOUT[index] || COLLAGE_LAYOUT[0];
  return {
    caption: project.title,
    subcaption: project.category,
    badge: `0${index + 1}`,
    ...layout,
  };
});

export default function FeatureBanner() {
  const sectionRef = useRef(null);

  useSplitText(sectionRef, '.fb-heading', { start: 'top 85%' });
  useMagnetic(sectionRef, '[data-magnetic]');

  useExperienceScroll(sectionRef, COLLAGE_SLOTS);

  return (
    <section ref={sectionRef} id="experience" className="fb-section panel">
      <div className="dark-grid-bg" aria-hidden="true" />
      <div className="section-container fb-layout">
        <div className="fb-copy">
          <p className="section-kicker" style={{ color: 'var(--color-accent)' }}>
            Experience &amp; Freelance Work
          </p>
          <h2 className="fb-heading">Experience &amp; Client Delivery.</h2>
          <p className="fb-desc">
            Delivering responsive freelance websites with React and GSAP alongside hands-on
            data science internship work in Python.
          </p>

          <a
            href={SOCIAL_LINKS.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="fb-cta"
            data-magnetic
          >
            <RollingText>View Full Resume</RollingText>
            <ArrowUpRight size={17} className="btn-arrow-icon" aria-hidden="true" />
          </a>

          <div className="fb-exp-list">
            <div className="fb-exp-rail" aria-hidden="true">
              <div className="fb-exp-rail-fill" />
            </div>
            {EXPERIENCE.map((exp, idx) => {
              const datesLabel = exp.start
                ? `${exp.start}${exp.end ? ` – ${exp.end}` : ''}`
                : null;
              const metaLine = [exp.role, datesLabel, exp.location].filter(Boolean).join(' · ');

              return (
                <article key={exp.id} className="fb-exp-item">
                  <span className="fb-exp-dot" aria-hidden="true" />
                  <span className="fb-exp-index">0{idx + 1}</span>
                  <div>
                    <div className="fb-exp-head">
                      <h3 className="fb-exp-company">{exp.company}</h3>
                      <span className="fb-exp-type">{exp.type}</span>
                    </div>
                    {metaLine && <p className="fb-exp-role">{metaLine}</p>}
                    <div className="fb-exp-bullets-wrap">
                      <ul className="fb-exp-bullets">
                        {exp.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="fb-exp-foot">
                      <div className="fb-exp-tech">
                        {exp.tech.map((t) => (
                          <span key={t} className="fb-exp-chip">
                            {t}
                          </span>
                        ))}
                      </div>
                      {exp.liveUrl && (
                        <a
                          href={exp.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="fb-exp-live"
                        >
                          <RollingText>Live Site</RollingText>
                          <ExternalLink size={12} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="fb-collage" aria-label="Experience visual collage">
          {COLLAGE_SLOTS.map((slot, i) => (
            <div
              key={i}
              className={`fb-collage-item fb-collage-item--${i + 1}`}
              style={{ transform: `rotate(${slot.rot}deg)` }}
            >
              <div className="fb-collage-parallax">
                <MediaSlot
                  caption={slot.caption}
                  subcaption={slot.subcaption}
                  aspectRatio={slot.aspectRatio}
                  tone={slot.tone}
                  badge={slot.badge}
                  accentOutline={i === 1}
                  showCaption={false}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
