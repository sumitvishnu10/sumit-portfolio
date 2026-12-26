import { useRef } from 'react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import MediaSlot from '../ui/MediaSlot';
import TransitionLink from '../ui/TransitionLink';
import { EXPERIENCE } from '../../data/experience';
import { FEATURED_PROJECTS } from '../../data/projects';
import { RESUME_PATH } from '../../config/links';
import { MOTION } from '../../config/motion';
import Panel from '../ui/Panel';
import { useResumeViewer } from '../../context/uiContexts';
import { useMagnetic } from '../../hooks/useMagnetic';
import { useTilt } from '../../hooks/useTilt';
import { useExperienceScroll } from '../../hooks/scroll/useExperienceScroll';
import RollingText from '../ui/RollingText';

const COLLAGE_LAYOUT = [
  { aspectRatio: '4 / 5', tone: 'meadow', spreadX: 118, spreadY: 128, stackRot: -8, rot: -4, floatDur: 3.3 },
  { aspectRatio: '1 / 1', tone: 'lime', spreadX: -118, spreadY: 108, stackRot: 7, rot: 3.5, floatDur: 4.2 },
  { aspectRatio: '4 / 5', tone: 'sunset', spreadX: 118, spreadY: -18, stackRot: -5, rot: -4.5, floatDur: 3.7 },
  { aspectRatio: '3 / 4', tone: 'twilight', spreadX: -118, spreadY: -36, stackRot: 6, rot: 4, floatDur: 4.7 },
  { aspectRatio: '1 / 1', tone: 'forest', spreadX: 0, spreadY: -175, stackRot: -2, rot: -2.5, floatDur: 3.9 },
];

const COLLAGE_SLOTS = FEATURED_PROJECTS.slice(0, 5).map((project, index) => {
  const layout = COLLAGE_LAYOUT[index] || COLLAGE_LAYOUT[0];
  return {
    id: project.id,
    caption: project.title,
    subcaption: project.category,
    badge: `0${index + 1}`,
    imageSrc: project.cardImageSrc || project.imageSrc,
    imageWidth: project.cardImageWidth || project.imageWidth,
    imageHeight: project.cardImageHeight || project.imageHeight,
    imageFit: project.cardImageFit || project.imageFit,
    imageObjectPosition: project.cardObjectPosition,
    imageBg: project.cardImageBg !== undefined ? project.cardImageBg : project.imageBg,
    lightOverlay: project.cardLightOverlay !== undefined ? project.cardLightOverlay : project.lightOverlay,
    ...layout,
  };
});

export default function FeatureBanner() {
  const sectionRef = useRef(null);
  const { openResume } = useResumeViewer();

  useMagnetic(sectionRef, '[data-magnetic]');
  useTilt(sectionRef, '.fb-collage-item', {
    innerSelector: '.fb-collage-tilt',
    maxTilt: MOTION.distances.tiltMax,
  });

  useExperienceScroll(sectionRef, COLLAGE_SLOTS);

  return (
    <Panel
      ref={sectionRef}
      id="experience"
      theme="light"
      bg="topo"
      transitionIn="curtain"
      label="Experience"
      className="fb-section topo-bg"
    >
      <div data-panel-content className="section-container fb-layout">
        <div className="fb-copy">
          <p className="section-kicker" data-reveal="eyebrow" style={{ color: 'var(--color-secondary)' }}>
            Experience &amp; Freelance Work
          </p>
          <h2 className="fb-heading" data-reveal="heading">Experience &amp; Client Delivery.</h2>
          <p className="fb-desc" data-reveal="paragraph">
            Delivering responsive freelance websites with React and GSAP alongside hands-on
            data science internship work in Python.
          </p>

          <a
            href={RESUME_PATH}
            className="fb-cta"
            data-cursor="view"
            data-magnetic
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              openResume(e.currentTarget);
            }}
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
              key={slot.id}
              className={`fb-collage-item fb-collage-item--${i + 1}`}
              style={{ transform: `rotate(${slot.rot}deg)` }}
            >
              <div className="fb-collage-parallax">
                <div className="fb-collage-tilt">
                  <TransitionLink
                    to={`/projects/${slot.id}`}
                    projectId={slot.id}
                    flipFromClosest=".fb-collage-item"
                    className="fb-collage-link"
                    data-cursor="interactive"
                    data-cursor-label="VIEW"
                  >
                    <MediaSlot
                      caption={slot.caption}
                      subcaption={slot.subcaption}
                      aspectRatio={slot.aspectRatio}
                      tone={slot.tone}
                      badge={slot.badge}
                      imageSrc={slot.imageSrc}
                      imageWidth={slot.imageWidth}
                      imageHeight={slot.imageHeight}
                      imageFit={slot.imageFit}
                      imageBg={slot.imageBg}
                      lightOverlay={slot.lightOverlay}
                      imageObjectPosition={slot.imageObjectPosition || (slot.imageFit === 'contain' ? 'center' : 'center 22%')}
                      accentOutline={i === 1}
                      showCaption={false}
                    />
                    <div className="card-glare" aria-hidden="true" />
                  </TransitionLink>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Panel>
  );
}
