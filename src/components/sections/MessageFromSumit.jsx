import { useRef } from 'react';
import Panel from '../ui/Panel';
import MediaSlot from '../ui/MediaSlot';
import Signature from '../ui/Signature';
import RollingText from '../ui/RollingText';
import { FEATURED_PROJECTS } from '../../data/projects';
import { EXPERIENCE } from '../../data/experience';
import { CERTIFICATIONS } from '../../data/certifications';
import { PROFILE } from '../../data/profile';
import { scrollToTarget } from '../../config/motion';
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

const ROW_ONE_CARDS = FEATURED_PROJECTS.slice(0, 4).map((p, idx) => ({
  id: p.id,
  caption: [p.title, p.year].filter(Boolean).join(', '),
  subcaption: p.category,
  aspectRatio: '4 / 5',
  tone: ['forest', 'meadow', 'sunset', 'night'][idx % 4],
  badge: p.num,
}));

const ROW_TWO_CARDS = [
  ...EXPERIENCE.slice(0, 2).map((e, idx) => ({
    caption: e.company,
    subcaption: [e.role, e.location].filter(Boolean).join(' · '),
    aspectRatio: '4 / 3',
    tone: idx === 0 ? 'forest' : 'sunset',
    badge: e.type,
  })),
  ...CERTIFICATIONS.slice(0, 2).map((c, idx) => ({
    caption: c.issuer,
    subcaption: c.name,
    aspectRatio: '4 / 3',
    tone: idx === 0 ? 'meadow' : 'twilight',
    badge: 'Cert',
  })),
];

export default function MessageFromSumit() {
  const wrapRef = useRef(null);

  useMagnetic(wrapRef, '[data-magnetic]');
  useMessageScroll(wrapRef);
  useAboutScroll(wrapRef);

  return (
    <div ref={wrapRef} className="mfs-group">
      {/* Panel 1: Pinned Statement + Opposing Velocity Marquees + Scrubbed Dark->Grey->Light + Signature Wipe */}
      <Panel
        id="about"
        data-theme="dark"
        data-theme-scrub="true"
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
            <p className="section-kicker">Message from Sumit</p>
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

      {/* Panel 2: Quote & Bio + Scattered Captioned Project/Experience Cards */}
      <Panel id="about-story" data-theme="light" className="mfs-section mfs-story-panel">
        <div className="section-container mfs-story-block">
          <div className="mfs-row-one-grid">
            {ROW_ONE_CARDS.map((card, i) => (
              <div key={i} className="mfs-row-one-card">
                <MediaSlot
                  caption={card.caption}
                  subcaption={card.subcaption}
                  aspectRatio={card.aspectRatio}
                  tone={card.tone}
                  badge={card.badge}
                />
              </div>
            ))}
          </div>
          <div className="mfs-quote-block">
            <blockquote className="mfs-pullquote">
              &ldquo;Somewhere between writing code and building products, I found that I enjoy
              creating things that people can actually experience.&rdquo;
            </blockquote>
            <div className="mfs-quote-sig">
              <Signature
                size="4.6rem"
                color="var(--color-accent)"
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

          <div className="mfs-row-two">
            {ROW_TWO_CARDS.map((card, i) => (
              <div key={i} className="mfs-row-two-card">
                <MediaSlot
                  caption={card.caption}
                  subcaption={card.subcaption}
                  aspectRatio={card.aspectRatio}
                  tone={card.tone}
                  badge={card.badge}
                  showCaption={false}
                />
              </div>
            ))}
          </div>
        </div>
      </Panel>
    </div>
  );
}
