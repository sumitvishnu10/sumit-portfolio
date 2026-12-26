import { useRef } from 'react';
import Panel from '../ui/Panel';
import MediaSlot from '../ui/MediaSlot';
import TransitionLink from '../ui/TransitionLink';
import Signature from '../ui/Signature';
import RollingText from '../ui/RollingText';
import { FEATURED_PROJECTS } from '../../data/projects';
import { PROFILE } from '../../data/profile';
import { MOTION, scrollToTarget } from '../../config/motion';
import { useMagnetic } from '../../hooks/useMagnetic';
import { useMessageScroll } from '../../hooks/scroll/useMessageScroll';
import { useAboutScroll } from '../../hooks/scroll/useAboutScroll';

const BIO_TERMS_REGEX = /(React|Node\.js|YOLOv8|OpenCV|internship)/g;

function renderHighlightedSummary(summary) {
  return summary.split(BIO_TERMS_REGEX).map((part, idx) =>
    idx % 2 === 1 ? (
      <span key={`${part}-${idx}`} className="mfs-bio-term">
        {part}
      </span>
    ) : (
      part
    )
  );
}

const STATEMENT_BAND_TOP =
  'BUILT AT HOME — SHIPPED TO REAL CLIENTS — MAKE IT FAST, MAKE IT BEAUTIFUL, MAKE IT WORK — ';
const STATEMENT_BAND_BOTTOM =
  'MAKE IT FAST, MAKE IT BEAUTIFUL, MAKE IT WORK — BUILT AT HOME — SHIPPED TO REAL CLIENTS — ';

const SCATTER_CONFIGS = [
  { tone: 'forest', aspectRatio: '4 / 5', rot: -2.6, speed: 0.65, sizeClass: 'is-lg', offsetClass: 'pos-1' },
  { tone: 'meadow', aspectRatio: '3 / 4', rot: 2.8, speed: 1.32, sizeClass: 'is-sm', offsetClass: 'pos-2' },
  { tone: 'sunset', aspectRatio: '1 / 1', rot: -1.8, speed: 0.9, sizeClass: 'is-md', offsetClass: 'pos-3' },
  { tone: 'night', aspectRatio: '4 / 5', rot: 2.4, speed: 1.38, sizeClass: 'is-lg', offsetClass: 'pos-4' },
  { tone: 'lime', aspectRatio: '3 / 4', rot: -2.2, speed: 0.72, sizeClass: 'is-sm', offsetClass: 'pos-5' },
];

const SCATTER_CARDS = FEATURED_PROJECTS.slice(0, 5).map((p, idx) => {
  const cfg = SCATTER_CONFIGS[idx] || SCATTER_CONFIGS[0];
  return {
    id: p.id,
    caption: [p.title, p.year].filter(Boolean).join(', '),
    subcaption: p.category,
    badge: p.num,
    imageSrc: p.cardImageSrc || p.imageSrc,
    imageWidth: p.cardImageWidth || p.imageWidth,
    imageHeight: p.cardImageHeight || p.imageHeight,
    imageFit: p.cardImageFit || p.imageFit,
    imageObjectPosition: p.cardObjectPosition,
    imageBg: p.cardImageBg !== undefined ? p.cardImageBg : p.imageBg,
    lightOverlay: p.cardLightOverlay !== undefined ? p.cardLightOverlay : p.lightOverlay,
    speed: MOTION.scatter.speeds[idx] ?? cfg.speed,
    ...cfg,
  };
});

export default function MessageFromSumit() {
  const wrapRef = useRef(null);

  useMagnetic(wrapRef, '[data-magnetic]');
  useMessageScroll(wrapRef);
  useAboutScroll(wrapRef);

  return (
    <div ref={wrapRef} className="mfs-group">
      {/* Step 2: Pinned Statement + Opposing Velocity Marquees + Scrubbed Dark->Grey->Light + Signature Wipe */}
      <Panel
        id="about"
        theme="dark"
        bg="grid"
        transitionIn="none"
        label="Message"
        className="mfs-section mfs-intro-panel"
      >
        <div className="mfs-band-wrap mfs-band-wrap--top" aria-hidden="true">
          <div className="mfs-band-track mfs-band-track--left" data-velocity>
            <span>{STATEMENT_BAND_TOP}</span>
            <span>{STATEMENT_BAND_TOP}</span>
            <span>{STATEMENT_BAND_TOP}</span>
          </div>
        </div>

        <div className="section-container mfs-intro-inner">
          <div className="mfs-intro-head">
            <p className="section-kicker" data-reveal="eyebrow">Message from Sumit</p>
            <h2 className="mfs-statement">
              Building <span className="accent-word">fast</span>,{' '}
              <span className="accent-word">beautiful</span> web products and shipping them to{' '}
              <span className="accent-word">real clients</span>.
            </h2>
            <div className="mfs-statement-sig">
              <Signature
                size="5rem"
                color="var(--accent)"
                animateOn="none"
              />
            </div>
          </div>
        </div>

        <div className="mfs-band-wrap mfs-band-wrap--bottom" aria-hidden="true">
          <div className="mfs-band-track mfs-band-track--right" data-velocity>
            <span>{STATEMENT_BAND_BOTTOM}</span>
            <span>{STATEMENT_BAND_BOTTOM}</span>
            <span>{STATEMENT_BAND_BOTTOM}</span>
          </div>
        </div>
      </Panel>

      {/* Step 3: Sticky Quote/Intro + Scattered Captioned Cards with Independent Parallax */}
      <Panel
        id="about-story"
        theme="light"
        bg="topo"
        transitionIn="none"
        tall
        label="Work Cards"
        className="mfs-section mfs-story-panel"
      >
        <div data-panel-content className="section-container mfs-scatter-layout">
          <div className="mfs-sticky-col">
            <p className="section-kicker">About &amp; Selected Captions</p>
            <div className="mfs-quote-block">
              <blockquote className="mfs-pullquote">
                &ldquo;Somewhere between writing code and building products, I found that I enjoy
                creating things that people can actually experience.&rdquo;
              </blockquote>
              <div className="mfs-quote-sig">
                <Signature
                  size="4.4rem"
                  color="#263B2B"
                  animateOn="scroll"
                  rotateStart={-12}
                  rotateEnd={-8}
                />
              </div>
            </div>

            <p className="mfs-bio">{renderHighlightedSummary(PROFILE.summary)}</p>

            <div>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget('contact');
                }}
                className="hero-badge mfs-badge"
                data-magnetic
              >
                <span className="hero-badge-dot" aria-hidden="true">
                  <span className="hero-badge-pulse" />
                </span>
                <RollingText>{PROFILE.badge}</RollingText>
              </a>
            </div>
          </div>

          <div className="mfs-scatter-col" aria-label="Selected project builds">
            {SCATTER_CARDS.map((card) => (
              <div
                key={card.id}
                className={`mfs-scatter-card mfs-scatter-card--${card.sizeClass} mfs-scatter-card--${card.offsetClass}`}
                data-speed={card.speed}
                style={{ '--card-rot': `${card.rot}deg` }}
              >
                <TransitionLink
                  to={`/projects/${card.id}`}
                  projectId={card.id}
                  flipFromClosest=".mfs-scatter-card"
                  className="mfs-scatter-link"
                >
                  <div className="mfs-scatter-media-wrap">
                    <MediaSlot
                      caption={card.caption}
                      subcaption={card.subcaption}
                      aspectRatio={card.aspectRatio}
                      tone={card.tone}
                      badge={card.badge}
                      imageSrc={card.imageSrc}
                      imageWidth={card.imageWidth}
                      imageHeight={card.imageHeight}
                      imageFit={card.imageFit}
                      imageBg={card.imageBg}
                      lightOverlay={card.lightOverlay}
                      imageObjectPosition={card.imageObjectPosition || (card.imageFit === 'contain' ? 'center' : 'center 22%')}
                      showCaption={false}
                      className="mfs-scatter-media"
                    />
                  </div>
                  <div className="mfs-scatter-caption">
                    <span className="mfs-scatter-title">{card.caption}</span>
                    <span className="mfs-scatter-sub">{card.subcaption}</span>
                  </div>
                </TransitionLink>
              </div>
            ))}
          </div>
        </div>
      </Panel>
    </div>
  );
}
