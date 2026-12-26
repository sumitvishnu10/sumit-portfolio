import { useRef } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import Marquee from '../ui/Marquee';
import Panel from '../ui/Panel';
import RollingText from '../ui/RollingText';
import { ALL_SKILLS, SKILLS } from '../../data/skills';
import { EDUCATION } from '../../data/education';
import { CERTIFICATIONS } from '../../data/certifications';
import { MOTION, scrollToTarget } from '../../config/motion';
import { useReveal } from '../../hooks/useReveal';
import { useMagnetic } from '../../hooks/useMagnetic';
import { useSkillsScroll } from '../../hooks/scroll/useSkillsScroll';
import { useCertsScroll } from '../../hooks/scroll/useAboutScroll';

const ROW_ONE_TECH = [...SKILLS.Frontend, ...SKILLS.Languages];
const ROW_TWO_TECH = [...SKILLS.Backend, ...SKILLS.Databases];
const ROW_THREE_TECH = [...SKILLS['AI / Computer Vision'], ...SKILLS['Tools & Platforms']];

const RENDERED_COUNT = ROW_ONE_TECH.length + ROW_TWO_TECH.length + ROW_THREE_TECH.length;
const OUTLINE_TEXT = 'JAVA · JAVASCRIPT · REACT.JS · NODE.JS · MONGODB · YOLOV8 · OPENCV · ';
const SKILL_GROUPS = Object.entries(SKILLS);

export default function SkillsAndCerts() {
  const sectionRef = useRef(null);
  const outlineTrackRef = useRef(null);

  useReveal(sectionRef, '.sc-cgpa-num', {
    type: 'counter',
    duration: MOTION.education.cgpaDuration,
    start: 'top 88%',
  });
  useMagnetic(sectionRef, '[data-magnetic]');
  useSkillsScroll(sectionRef, outlineTrackRef);
  useCertsScroll(sectionRef);

  return (
    <Panel
      ref={sectionRef}
      id="skills"
      theme="grey"
      bg="topo"
      transitionIn="fade"
      tall
      label="Skills"
      className="sc-section"
      data-skill-count={RENDERED_COUNT === ALL_SKILLS.length ? RENDERED_COUNT : ALL_SKILLS.length}
    >
      {/* Light Band: Skills Marquee */}
      <div data-panel-content className="sc-skills-band topo-bg">
        <div className="section-container sc-top">
          <div>
            <h2 className="sc-heading">
              <span className="sc-heading-main">skills</span>
              <span className="sc-heading-amp">
                <span className="sc-heading-amp-symbol">&amp;</span>
                <span className="sc-heading-main">tools</span>
              </span>
            </h2>
          </div>

          <div className="sc-top-right">
            <p className="sc-desc" data-reveal="paragraph">
              Full-stack web development across Java, JavaScript, React, Node.js, Spring Boot,
              MongoDB, SQL, and computer vision with YOLOv8 and OpenCV.
            </p>
            <a
              href="#certifications"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget('certifications', 70);
              }}
              className="sc-cta"
              data-magnetic
            >
              <RollingText>view certifications</RollingText>
              <ArrowDown size={16} className="btn-arrow-icon" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="sc-outline-strip" aria-hidden="true">
          <div ref={outlineTrackRef} className="sc-outline-track">
            <span>{OUTLINE_TEXT}</span>
            <span>{OUTLINE_TEXT}</span>
            <span>{OUTLINE_TEXT}</span>
            <span>{OUTLINE_TEXT}</span>
          </div>
        </div>

        <div className="sc-marquee-wrap">
          <Marquee
            items={ROW_ONE_TECH}
            direction={-1}
            speed={54}
            variant="light"
            label="Frontend frameworks and programming languages"
          />
          <Marquee
            items={ROW_TWO_TECH}
            direction={1}
            speed={48}
            variant="dark"
            label="Backend APIs and databases"
          />
          <Marquee
            items={ROW_THREE_TECH}
            direction={-1}
            speed={34}
            variant="outline"
            label="AI computer vision and developer tools"
          />
        </div>

        {/* Grouped Skills Breakdown from src/data/skills.js */}
        <div className="section-container sc-groups-grid" aria-label="Skills by category">
          {SKILL_GROUPS.map(([group, items]) => (
            <div key={group} className="sc-group-card">
              <h3 className="sc-group-title">{group}</h3>
              <div className="sc-group-pills">
                {items.map((item) => (
                  <span key={item} className="sc-group-pill">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dark Band: Education & Certifications (strictly alternating before Light Socials) */}
      <div id="certifications" className="sc-certs-band">
        <div className="dark-grid-bg" aria-hidden="true" />
        <div className="section-container sc-certs-grid">
          <div className="sc-cert-card sc-cert-card--edu">
            <div className="sc-cert-card-inner">
              <h3 className="sc-cert-kicker">Education</h3>
              {EDUCATION.map((edu) => (
                <div key={edu.id} className="sc-cert-entry">
                  <p className="sc-cert-title">{edu.degree}</p>
                  <p className="sc-cert-issuer">{edu.institution}</p>
                  <p className="sc-cert-year">
                    <span className="sc-edu-dates">{edu.dates}</span>
                    {edu.cgpa ? (
                      <>
                        {' · CGPA: '}
                        <span
                          className="sc-cgpa-num"
                          data-count-target={edu.cgpa}
                          data-count-decimals="2"
                          data-count-snap={MOTION.education.cgpaSnap}
                        >
                          {edu.cgpa}
                        </span>
                      </>
                    ) : (
                      ''
                    )}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div className="sc-cert-card sc-cert-card--certs">
            <div className="sc-cert-card-inner">
              <h3 className="sc-cert-kicker">Certifications</h3>
              <div className="sc-cert-list">
                {CERTIFICATIONS.map((cert) => (
                  <div key={cert.id} className="sc-cert-entry">
                    <p className="sc-cert-title">{cert.name}</p>
                    <p className="sc-cert-issuer">
                      {cert.issuer}
                      {cert.date ? ` · ${cert.date}` : ''}
                    </p>
                    {cert.credentialUrl && (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sc-cert-link"
                      >
                        <RollingText>Credential</RollingText>
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Panel>
  );
}
