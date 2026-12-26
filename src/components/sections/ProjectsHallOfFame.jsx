import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import MediaSlot from '../ui/MediaSlot';
import TransitionLink from '../ui/TransitionLink';
import RollingText from '../ui/RollingText';
import { FEATURED_PROJECTS } from '../../data/projects';
import { EXPERIENCE } from '../../data/experience';
import { CERTIFICATIONS } from '../../data/certifications';
import { SOCIAL_LINKS } from '../../config/links';
import { MOTION, shouldReduceMotion, scrollToTarget } from '../../config/motion';
import Panel from '../ui/Panel';
import { useTilt } from '../../hooks/useTilt';
import { useMagnetic } from '../../hooks/useMagnetic';
import { useHallOfFameScroll } from '../../hooks/scroll/useHallOfFameScroll';

const CARD_TONES = {
  'yuva-b2b-supplies': 'meadow',
  'kevin-sports': 'sunset',
  'chitti-4-0': 'lime',
  figureverse: 'twilight',
  'sai-saran-sports': 'forest',
};

// 9 unique items across 3 columns (5 featured projects + 2 experience + 2 certifications, zero duplicates)
const ALL_HOF_ITEMS = [
  ...FEATURED_PROJECTS.slice(0, 5).map((p) => ({
    id: p.id,
    kind: 'project',
    num: p.num,
    title: p.title,
    category: p.category,
    year: p.year,
    summary: p.summary,
    tech: p.tech,
    liveUrl: p.liveUrl,
    repoUrl: p.repoUrl,
    imageSrc: p.cardImageSrc || p.imageSrc,
    imageWidth: p.cardImageWidth || p.imageWidth,
    imageHeight: p.cardImageHeight || p.imageHeight,
    imageFit: p.cardImageFit || p.imageFit,
    imageObjectPosition: p.cardObjectPosition,
    imageBg: p.cardImageBg !== undefined ? p.cardImageBg : p.imageBg,
    lightOverlay: p.cardLightOverlay !== undefined ? p.cardLightOverlay : p.lightOverlay,
    tone: CARD_TONES[p.id] || 'forest',
    detailPath: `/projects/${p.id}`,
  })),
  ...EXPERIENCE.slice(0, 2).map((exp, idx) => ({
    id: `exp-${exp.id}`,
    kind: 'experience',
    num: `E${idx + 1}`,
    title: exp.company,
    category: `${exp.type} · ${exp.role}`,
    year: exp.location || exp.type,
    summary: exp.bullets[0],
    tech: exp.tech.slice(0, 4),
    liveUrl: exp.liveUrl,
    repoUrl: null,
    imageSrc: exp.cardImageSrc,
    imageWidth: exp.cardImageWidth,
    imageHeight: exp.cardImageHeight,
    imageFit: exp.cardImageFit,
    imageBg: exp.cardImageBg,
    lightOverlay: exp.cardLightOverlay,
    tone: idx === 0 ? 'night' : 'sunset',
    anchorTarget: 'experience',
  })),
  ...CERTIFICATIONS.slice(0, 2).map((cert, idx) => ({
    id: `cert-${cert.id}`,
    kind: 'certification',
    num: `C${idx + 1}`,
    title: cert.name,
    category: `Certification · ${cert.issuer}`,
    year: cert.date || 'Verified',
    summary: `Issued by ${cert.issuer} — verified credential from portfolio coursework.`,
    tech: [cert.issuer],
    liveUrl: cert.credentialUrl,
    repoUrl: null,
    tone: idx === 0 ? 'meadow' : 'twilight',
    anchorTarget: 'certifications',
  })),
];

// Distribute cleanly across 3 balanced columns for desktop parallax grid
const COLUMNS = [
  [ALL_HOF_ITEMS[0], ALL_HOF_ITEMS[3], ALL_HOF_ITEMS[6]], // Col 1 (moves up: -18%)
  [ALL_HOF_ITEMS[1], ALL_HOF_ITEMS[4], ALL_HOF_ITEMS[7]], // Col 2 (moves down: +18%)
  [ALL_HOF_ITEMS[2], ALL_HOF_ITEMS[5], ALL_HOF_ITEMS[8]], // Col 3 (moves up: -18%)
];

export default function ProjectsHallOfFame() {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const progressFillRef = useRef(null);

  const [flippedId, setFlippedId] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobileCarousel, setIsMobileCarousel] = useState(() =>
    typeof window !== 'undefined'
      ? !window.matchMedia(MOTION.queries.desktop).matches || shouldReduceMotion()
      : false
  );

  useTilt(sectionRef, '.hof-card', {
    innerSelector: '.hof-card-inner',
    maxTilt: MOTION.distances.tiltMax,
  });
  useMagnetic(sectionRef, '[data-magnetic]');

  useEffect(() => {
    const desktopMq = window.matchMedia(MOTION.queries.desktop);
    const rm = window.matchMedia(MOTION.queries.reduced);
    const updateMode = () => {
      setIsMobileCarousel(!desktopMq.matches || shouldReduceMotion());
    };
    updateMode();
    desktopMq.addEventListener('change', updateMode);
    window.addEventListener('resize', updateMode);
    rm.addEventListener('change', updateMode);
    return () => {
      desktopMq.removeEventListener('change', updateMode);
      window.removeEventListener('resize', updateMode);
      rm.removeEventListener('change', updateMode);
    };
  }, []);

  useHallOfFameScroll({ sectionRef });

  const handleCarouselScroll = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
    const p = Math.min(1, Math.max(0, viewport.scrollLeft / maxScroll));
    if (progressFillRef.current) {
      progressFillRef.current.style.transform = `scaleX(${p})`;
    }
    const nextIdx = Math.min(ALL_HOF_ITEMS.length - 1, Math.round(p * (ALL_HOF_ITEMS.length - 1)));
    setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  };

  const jumpToMobileCard = (idx) => {
    const viewport = viewportRef.current;
    const cards = viewport?.querySelectorAll('.hof-card');
    const clamped = Math.max(0, Math.min(ALL_HOF_ITEMS.length - 1, idx));
    const card = cards?.[clamped];
    if (viewport && card) {
      const left = card.offsetLeft - Math.max(0, (viewport.clientWidth - card.clientWidth) / 2);
      viewport.scrollTo({
        left,
        behavior: shouldReduceMotion() ? 'auto' : 'smooth',
      });
    }
    setActiveIndex(clamped);
  };

  const handleCardTap = (e, id) => {
    const isCoarse = typeof window !== 'undefined' && window.matchMedia('(hover: none), (pointer: coarse)').matches;
    if (!isMobileCarousel && !isCoarse) return;
    if (e.target.closest('a, button')) return;
    setFlippedId((prev) => (prev === id ? null : id));
  };

  const renderCard = (item) => {
    const isFlipped = flippedId === item.id;

    const CardMediaLink = item.detailPath ? (
      <TransitionLink
        to={item.detailPath}
        projectId={item.id}
        flipFromClosest=".hof-card"
        className="hof-card-media-link"
        aria-label={`View ${item.title} details`}
      >
        <MediaSlot
          aspectRatio="4 / 5"
          tone={item.tone}
          badge={item.num}
          caption={item.title}
          subcaption={item.category}
          imageSrc={item.imageSrc}
          imageWidth={item.imageWidth}
          imageHeight={item.imageHeight}
          imageFit={item.imageFit}
          imageBg={item.imageBg}
          lightOverlay={item.lightOverlay}
          imageObjectPosition={item.imageObjectPosition || (item.imageFit === 'contain' ? 'center' : 'center 22%')}
          showCaption={false}
          className="hof-media"
        />
      </TransitionLink>
    ) : (
      <a
        href={`#${item.anchorTarget}`}
        onClick={(e) => {
          e.preventDefault();
          scrollToTarget(item.anchorTarget);
        }}
        className="hof-card-media-link"
        aria-label={`Jump to ${item.title} section`}
      >
        <MediaSlot
          aspectRatio="4 / 5"
          tone={item.tone}
          badge={item.num}
          caption={item.title}
          subcaption={item.category}
          imageSrc={item.imageSrc}
          imageWidth={item.imageWidth}
          imageHeight={item.imageHeight}
          imageFit={item.imageFit}
          imageBg={item.imageBg}
          lightOverlay={item.lightOverlay}
          imageObjectPosition={item.imageObjectPosition || (item.imageFit === 'contain' ? 'center' : 'center 22%')}
          showCaption={false}
          className="hof-media"
        />
      </a>
    );

    return (
      <article
        key={item.id}
        className={`hof-card ${isFlipped ? 'is-flipped' : ''}`}
        onClick={(e) => handleCardTap(e, item.id)}
      >
        <div className="card-glare" aria-hidden="true" />
        <div className="hof-card-inner">
          <div className="hof-card-front">
            {CardMediaLink}
            <div className="hof-card-footer">
              <h3 className="hof-card-title">{item.title}</h3>
              {(isMobileCarousel || item.year) && (
                <span className="hof-card-year">{isMobileCarousel ? 'Tap' : item.year}</span>
              )}
            </div>
          </div>

          <div className="hof-card-hover">
            <div className="hof-hover-top">
              <span className="hof-hover-num">{item.num}</span>
              {item.year && <span className="hof-hover-role">{item.year}</span>}
            </div>
            <div className="hof-hover-mid">
              <h3 className="hof-hover-title">{item.title}</h3>
              <p className="hof-hover-summary">{item.summary}</p>
              <div className="hof-hover-tags">
                {item.tech.map((t) => (
                  <span key={t} className="hof-hover-tag">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="hof-hover-actions">
              {item.detailPath ? (
                <TransitionLink
                  to={item.detailPath}
                  projectId={item.id}
                  flipFromClosest=".hof-card"
                  className="hof-hover-cta"
                >
                  <RollingText>View project</RollingText>
                  <ArrowRight size={15} className="btn-arrow-icon" aria-hidden="true" />
                </TransitionLink>
              ) : (
                <a
                  href={`#${item.anchorTarget}`}
                  onClick={(e) => {
                    e.preventDefault();
                    scrollToTarget(item.anchorTarget);
                  }}
                  className="hof-hover-cta"
                >
                  <RollingText>Go to section</RollingText>
                  <ArrowRight size={15} className="btn-arrow-icon" aria-hidden="true" />
                </a>
              )}
              <div className="hof-hover-links">
                {item.liveUrl && (
                  <a
                    href={item.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hof-hover-btn"
                  >
                    Live <ExternalLink size={13} aria-hidden="true" />
                  </a>
                )}
                {item.repoUrl && (
                  <a
                    href={item.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hof-hover-btn"
                  >
                    Code <ArrowUpRight size={13} aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </article>
    );
  };

  return (
    <Panel
      ref={sectionRef}
      id="projects"
      theme="dark"
      bg="grid"
      transitionIn="curtain"
      label="Hall of Fame"
      className="hof-section"
      aria-label="Featured projects and milestones showcase"
    >
      <div className="section-container hof-header">
        <div>
          <p className="section-kicker" data-reveal="eyebrow" style={{ color: 'var(--accent)' }}>
            Selected Archive · 01 — 09
          </p>
          <h2 className="hof-heading" data-reveal="heading">
            Hall of <span className="hof-heading-serif accent-word">Fame</span>
          </h2>
        </div>

        <div className="hof-header-right">
          <p className="hof-intro" data-reveal="paragraph">
            Five featured client &amp; MERN builds alongside core engineering internships and
            certifications.
          </p>
          <a
            href={SOCIAL_LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hof-github-cta"
            data-magnetic
          >
            <RollingText>See more on GitHub</RollingText>
            <ArrowUpRight size={18} className="btn-arrow-icon" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Desktop (>=1024px): 3 staggered counter-moving columns inside pinned 150vh stage */}
      <div className="section-container hof-desktop-grid" aria-label="Hall of Fame 3-column grid">
        {COLUMNS.map((colItems, colIdx) => (
          <div
            key={colIdx}
            className={`hof-col hof-col--${colIdx + 1}`}
            data-col-dir={colIdx === 1 ? 'down' : 'up'}
          >
            {colItems.map((item) => renderCard(item))}
          </div>
        ))}
      </div>

      {/* Mobile & Touch (<1024px or reduced motion): Horizontal swipe carousel */}
      <div
        ref={viewportRef}
        className="hof-mobile-carousel"
        onScroll={handleCarouselScroll}
        aria-label="Hall of Fame swipe carousel"
      >
        <div className="hof-mobile-track">
          {ALL_HOF_ITEMS.map((item) => renderCard(item))}
        </div>
      </div>

      <div className="section-container hof-mobile-controls">
        <span className="hof-counter">
          0{activeIndex + 1} <span className="hof-counter-sep">/</span> 0{ALL_HOF_ITEMS.length}
        </span>
        <div className="hof-progress-bar" aria-hidden="true">
          <div ref={progressFillRef} className="hof-progress-fill" />
        </div>
        <div className="hof-dots" role="tablist" aria-label="Select item">
          {ALL_HOF_ITEMS.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`Jump to ${item.title}`}
              onClick={() => jumpToMobileCard(idx)}
              className={`hof-dot-btn ${idx === activeIndex ? 'is-active' : ''}`}
            />
          ))}
        </div>
      </div>
    </Panel>
  );
}
