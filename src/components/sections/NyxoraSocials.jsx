import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import MediaSlot from '../ui/MediaSlot';
import RollingText from '../ui/RollingText';
import { FEATURED_PROJECTS } from '../../data/projects';
import { SOCIAL_LINKS } from '../../config/links';
import { useSplitText } from '../../hooks/useSplitText';
import { useMagnetic } from '../../hooks/useMagnetic';
import { useNyxoraScroll } from '../../hooks/scroll/useNyxoraScroll';

const FAN_CARDS = [
  { caption: 'NYXORA Studio', subcaption: 'Digital Agency', aspectRatio: '3 / 4', tone: 'night', badge: '01', baseRot: -15, spreadRot: -20, spreadX: -24 },
  ...FEATURED_PROJECTS.slice(0, 5).map((p, idx) => {
    const baseRot = [-9, -3, 3, 9, 15][idx];
    const spreadRot = [-12, -4, 4, 12, 20][idx];
    const spreadX = [-14, -5, 5, 14, 24][idx];
    return {
      caption: p.title,
      subcaption: p.category,
      aspectRatio: '3 / 4',
      tone: ['sunset', 'meadow', 'lime', 'twilight', 'forest'][idx % 5],
      badge: `0${idx + 2}`,
      baseRot,
      spreadRot,
      spreadX,
    };
  }),
];

export default function NyxoraSocials() {
  const sectionRef = useRef(null);

  useSplitText(sectionRef, '.ns-heading', { start: 'top 85%' });
  useMagnetic(sectionRef, '[data-magnetic]');

  useNyxoraScroll(sectionRef, FAN_CARDS);

  return (
    <section ref={sectionRef} id="nyxora" className="ns-section panel topo-bg">
      <div className="section-container">
        <div className="ns-header">
          <div>
            <p className="section-kicker">NYXORA &amp; Dispatches</p>
            <h2 className="ns-heading">
              <span>What&apos;s up</span>
              <span>On Socials</span>
            </h2>
          </div>

          <div className="ns-nyxora-blurb">
            <p>
              Building <strong>NYXORA</strong> — a digital agency focused on next-generation web
              applications, immersive experiences, and scalable software solutions.
            </p>
            <a
              href={SOCIAL_LINKS.nyxora}
              target="_blank"
              rel="noopener noreferrer"
              className="ns-nyxora-link"
              data-magnetic
            >
              <RollingText>Discover Nyxora</RollingText>
              <ArrowUpRight size={16} className="btn-arrow-icon" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* 6 Portrait Cards Fanned Like a Hand of Cards */}
        <div className="ns-fan-stage" aria-label="Featured dispatches deck">
          {FAN_CARDS.map((card, i) => (
            <div key={i} className="ns-fan-card" style={{ zIndex: i + 1 }}>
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

        <div className="ns-follow-bar">
          <span className="ns-follow-label">Follow me</span>
          <div className="ns-follow-links">
            <a href={SOCIAL_LINKS.github} target="_blank" rel="noopener noreferrer" data-magnetic>
              <RollingText>GitHub</RollingText> <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" data-magnetic>
              <RollingText>LinkedIn</RollingText> <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a href={SOCIAL_LINKS.emailWithSubject} data-magnetic>
              <RollingText>Email</RollingText> <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
