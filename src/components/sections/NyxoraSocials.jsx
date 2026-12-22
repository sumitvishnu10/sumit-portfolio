import { useRef } from 'react';
import { ArrowUpRight } from 'lucide-react';
import MediaSlot from '../ui/MediaSlot';
import RollingText from '../ui/RollingText';
import { FEATURED_PROJECTS } from '../../data/projects';
import { SOCIAL_LINKS } from '../../config/links';
import { gsap, useGSAP, MOTION } from '../../config/motion';
import { useSplitText } from '../../hooks/useSplitText';
import { useMagnetic } from '../../hooks/useMagnetic';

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

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Mobile & all motion: clean clip-path reveal
      mm.add(MOTION.queries.allowMotion, () => {
        const cards = Array.from(sectionRef.current?.querySelectorAll('.ns-fan-card') || []);
        cards.forEach((card, idx) => {
          const box = card.querySelector('.media-slot-box');
          if (!box) return;
          gsap.fromTo(
            box,
            { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.15 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              scale: 1,
              duration: MOTION.duration.base,
              delay: idx * 0.06,
              ease: MOTION.ease.expo,
              clearProps: 'clipPath,transform',
              scrollTrigger: { trigger: '.ns-fan-stage', start: 'top 84%', once: true },
            }
          );
        });
      });

      // Desktop: Fanned hand of cards (-18..18deg) that spreads apart on scroll & hover
      mm.add(MOTION.queries.desktop, () => {
        const cards = Array.from(sectionRef.current?.querySelectorAll('.ns-fan-card') || []);
        const stage = sectionRef.current?.querySelector('.ns-fan-stage');
        if (!cards.length || !stage) return;

        cards.forEach((card, idx) => {
          const spec = FAN_CARDS[idx];
          gsap.fromTo(
            card,
            { rotation: spec.baseRot * 0.45, x: 0 },
            {
              rotation: spec.spreadRot,
              x: spec.spreadX,
              ease: MOTION.ease.scrub,
              scrollTrigger: {
                trigger: stage,
                start: 'top 85%',
                end: 'bottom 35%',
                scrub: true,
              },
            }
          );
        });

        const cleanups = [];
        cards.forEach((card, idx) => {
          const onEnter = () => {
            cards.forEach((other, oIdx) => {
              const offset = oIdx < idx ? -22 : oIdx > idx ? 22 : 0;
              gsap.to(other, {
                x: FAN_CARDS[oIdx].spreadX + offset,
                y: other === card ? -28 : 0,
                scale: other === card ? 1.07 : 0.96,
                opacity: other === card ? 1 : 0.65,
                duration: 0.38,
                ease: MOTION.ease.out,
                overwrite: 'auto',
              });
            });
          };

          const onLeave = () => {
            cards.forEach((other, oIdx) => {
              gsap.to(other, {
                x: FAN_CARDS[oIdx].spreadX,
                y: 0,
                scale: 1,
                opacity: 1,
                duration: 0.38,
                ease: MOTION.ease.out,
                overwrite: 'auto',
              });
            });
          };

          card.addEventListener('mouseenter', onEnter);
          card.addEventListener('mouseleave', onLeave);
          cleanups.push(() => {
            card.removeEventListener('mouseenter', onEnter);
            card.removeEventListener('mouseleave', onLeave);
          });
        });

        return () => {
          cleanups.forEach((fn) => fn());
          gsap.set(cards, { clearProps: 'transform,opacity' });
        };
      });

      mm.add(MOTION.queries.reduced, () => {
        gsap.from('.ns-fan-card', {
          opacity: 0,
          duration: MOTION.duration.fast,
          ease: MOTION.ease.gentle,
          clearProps: 'opacity',
          scrollTrigger: { trigger: '.ns-fan-stage', start: 'top 85%', once: true },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} id="nyxora" className="ns-section topo-bg">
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
