import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import MediaSlot from '../ui/MediaSlot';
import RollingText from '../ui/RollingText';
import { FEATURED_PROJECTS } from '../../data/projects';
import { SOCIAL_LINKS } from '../../config/links';
import { useSplitText } from '../../hooks/useSplitText';
import { useMagnetic } from '../../hooks/useMagnetic';
import { useNyxoraScroll } from '../../hooks/scroll/useNyxoraScroll';

const BASE_ROTS = [-18, -10.8, -3.6, 3.6, 10.8, 18];
const SPREAD_ROTS = [-26, -15.6, -5.2, 5.2, 15.6, 26];

const FAN_CARDS = [
  {
    caption: 'NYXORA Studio',
    subcaption: 'Digital Agency',
    aspectRatio: '3 / 4',
    tone: 'night',
    badge: '01',
    baseRot: BASE_ROTS[0],
    spreadRot: SPREAD_ROTS[0],
    spreadX: '-9vw',
    flatX: '-3.5vw',
  },
  ...FEATURED_PROJECTS.slice(0, 5).map((p, idx) => {
    const slotIdx = idx + 1;
    const offsetUnit = slotIdx - 2.5;
    return {
      caption: p.title,
      subcaption: p.category,
      aspectRatio: '3 / 4',
      tone: ['sunset', 'meadow', 'lime', 'twilight', 'forest'][idx % 5],
      badge: `0${slotIdx + 1}`,
      baseRot: BASE_ROTS[slotIdx],
      spreadRot: SPREAD_ROTS[slotIdx],
      spreadX: `${(offsetUnit * 3.6).toFixed(2)}vw`,
      flatX: `${(offsetUnit * 1.4).toFixed(2)}vw`,
    };
  }),
];

export default function NyxoraSocials() {
  const sectionRef = useRef(null);

  useSplitText(sectionRef, '.ns-heading', { start: 'top 85%' });
  useMagnetic(sectionRef, '[data-magnetic]');

  useNyxoraScroll(sectionRef, FAN_CARDS);

  return (
    <section ref={sectionRef} id="nyxora" data-theme="light" className="ns-section panel topo-bg">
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
