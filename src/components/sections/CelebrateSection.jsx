import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import MediaSlot from '../ui/MediaSlot';
import RollingText from '../ui/RollingText';
import TransitionLink from '../ui/TransitionLink';
import { FEATURED_PROJECTS, getProjectById } from '../../data/projects';
import { SOCIAL_LINKS } from '../../config/links';
import Panel from '../ui/Panel';
import { useMagnetic } from '../../hooks/useMagnetic';
import { useCelebrateScroll } from '../../hooks/scroll/useCelebrateScroll';

const ARCH_ROTATIONS = [-13.5, -8.5, -3, 2, 8.5, 13.5];
const ARCH_Y = [46, 20, 4, -8, 16, 44];
const ARCH_Z = [1, 2, 3, 6, 4, 2];

const celebrateProject = getProjectById('celebrate');

const FAN_CARDS = [
  {
    caption: 'Celebrate',
    subcaption: 'Event Marketplace',
    aspectRatio: '5 / 7',
    tone: 'night',
    badge: '01',
    imageSrc: celebrateProject?.cardImageSrc || celebrateProject?.imageSrc,
    imageWidth: celebrateProject?.cardImageWidth || celebrateProject?.imageWidth,
    imageHeight: celebrateProject?.cardImageHeight || celebrateProject?.imageHeight,
    imageFit: celebrateProject?.cardImageFit || celebrateProject?.imageFit,
    imageObjectPosition: celebrateProject?.cardObjectPosition,
    imageBg:
      celebrateProject?.cardImageBg !== undefined
        ? celebrateProject.cardImageBg
        : celebrateProject?.imageBg,
    lightOverlay:
      celebrateProject?.cardLightOverlay !== undefined
        ? celebrateProject.cardLightOverlay
        : celebrateProject?.lightOverlay,
    baseRot: ARCH_ROTATIONS[0],
    archY: ARCH_Y[0],
    archZ: ARCH_Z[0],
    introRot: -4,
  },
  ...FEATURED_PROJECTS.slice(0, 5).map((p, idx) => {
    const slotIdx = idx + 1;
    const centerDelta = slotIdx - 2.5;
    return {
      caption: p.title,
      subcaption: p.category,
      aspectRatio: '5 / 7',
      tone: ['sunset', 'meadow', 'lime', 'twilight', 'forest'][idx % 5],
      badge: `0${slotIdx + 1}`,
      imageSrc: p.cardImageSrc || p.imageSrc,
      imageWidth: p.cardImageWidth || p.imageWidth,
      imageHeight: p.cardImageHeight || p.imageHeight,
      imageFit: p.cardImageFit || p.imageFit,
      imageObjectPosition: p.cardObjectPosition,
      imageBg: p.cardImageBg !== undefined ? p.cardImageBg : p.imageBg,
      lightOverlay: p.cardLightOverlay !== undefined ? p.cardLightOverlay : p.lightOverlay,
      baseRot: ARCH_ROTATIONS[slotIdx],
      archY: ARCH_Y[slotIdx],
      archZ: ARCH_Z[slotIdx],
      introRot: centerDelta * 1.4,
    };
  }),
];

export default function CelebrateSection() {
  const sectionRef = useRef(null);

  useMagnetic(sectionRef, '[data-magnetic]');

  useCelebrateScroll(sectionRef, FAN_CARDS);

  return (
    <Panel
      ref={sectionRef}
      id="celebrate"
      theme="light"
      bg="topo"
      transitionIn="sheet"
      label="Celebrate"
      className="celebrate-section topo-bg"
    >
      <div data-panel-content className="section-container">
        <div className="celebrate-header">
          <div>
            <p className="section-kicker" data-reveal="eyebrow">Celebrate &amp; Projects</p>
            <h2 className="celebrate-heading" data-reveal="heading">
              <span>What&apos;s up</span>
              <span>On Socials</span>
            </h2>
          </div>

          <div className="celebrate-blurb">
            <p>
              Developing <strong>Celebrate</strong> — an AI-powered event planning marketplace
              focused on South India, built in React and TypeScript with Supabase authentication.
            </p>
            <TransitionLink
              to="/projects/celebrate"
              projectId="celebrate"
              className="celebrate-link"
              data-magnetic
            >
              <RollingText>Discover Celebrate</RollingText>
              <ArrowUpRight size={16} className="btn-arrow-icon" aria-hidden="true" />
            </TransitionLink>
          </div>
        </div>

        {/* 6 Portrait Cards Fanned Like a Hand of Cards */}
        <div className="celebrate-fan-stage" aria-label="Celebrate and featured projects deck">
          {FAN_CARDS.map((card, i) => (
            <div key={card.badge || i} className="celebrate-fan-card" style={{ zIndex: i + 1 }}>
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
              />
            </div>
          ))}
        </div>

        <div className="celebrate-follow-bar">
          <span className="celebrate-follow-label">Follow me</span>
          <div className="celebrate-follow-links">
            <a href={SOCIAL_LINKS.github} target="_blank" rel="noopener noreferrer" data-magnetic>
              <RollingText>GitHub</RollingText> <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" data-magnetic>
              <RollingText>LinkedIn</RollingText> <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a
              href={SOCIAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Sumit Vishnu on Instagram (opens in a new tab)"
              data-magnetic
            >
              <RollingText>Instagram</RollingText> <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a href={SOCIAL_LINKS.emailWithSubject} data-magnetic>
              <RollingText>Email</RollingText> <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </Panel>
  );
}
