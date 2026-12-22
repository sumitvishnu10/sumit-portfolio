import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import MediaSlot from '../ui/MediaSlot';
import { gsap, useGSAP, SplitText, MOTION, scrollToTarget } from '../../config/motion';
import RollingText from '../ui/RollingText';

const SPLIT_BLOCKS = [
  {
    top: 'SELECTED',
    bottom: 'WORK',
    desc: 'Full-stack web applications, client marketplaces, and IoT platforms built end-to-end.',
    href: '#projects',
    targetId: 'projects',
    cta: 'Explore Hall of Fame',
  },
  {
    top: 'OPEN',
    bottom: 'SOURCE',
    desc: 'Public repositories, experiments, and code shared directly on GitHub.',
    href: '#opensource',
    targetId: 'opensource',
    cta: 'Browse Repositories',
  },
];

export default function SplitTitleBlocks() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        // Flank tall MediaSlots slide in from outer left and right edges
        gsap.from('.split-flank--left', {
          xPercent: -45,
          opacity: 0,
          duration: MOTION.duration.slow,
          ease: MOTION.ease.expo,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        });

        gsap.from('.split-flank--right', {
          xPercent: 45,
          opacity: 0,
          duration: MOTION.duration.slow,
          ease: MOTION.ease.expo,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
            once: true,
          },
        });

        // Giant 12vw titles + lime scribble underline drawn on scroll
        const cards = Array.from(sectionRef.current?.querySelectorAll('.split-block-card') || []);
        cards.forEach((card) => {
          const line1 = card.querySelector('.split-line-1');
          const line2 = card.querySelector('.split-line-2');
          const scribble = card.querySelector('.split-scribble-path');
          const meta = card.querySelectorAll('.split-block-desc, .split-block-cta');

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: card,
              start: 'top 82%',
              once: true,
            },
          });

          if (line1) {
            tl.from(
              line1,
              {
                xPercent: -35,
                opacity: 0,
                duration: MOTION.duration.base,
                ease: MOTION.ease.expo,
                clearProps: 'transform,opacity',
              },
              0
            );
          }
          if (line2) {
            tl.from(
              line2,
              {
                xPercent: 35,
                opacity: 0,
                duration: MOTION.duration.base,
                ease: MOTION.ease.expo,
                clearProps: 'transform,opacity',
              },
              0.08
            );
          }
          if (scribble) {
            const len = scribble.getTotalLength?.() || 240;
            gsap.set(scribble, { strokeDasharray: len, strokeDashoffset: len });
            tl.to(
              scribble,
              {
                strokeDashoffset: 0,
                duration: 0.9,
                ease: MOTION.ease.inOut,
              },
              0.2
            );
          }
          tl.from(
            meta,
            {
              y: 18,
              opacity: 0,
              duration: 0.65,
              stagger: 0.08,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            0.25
          );
        });
      });

      // Desktop hover: stagger chars y -8 + arrow nudge
      mm.add(MOTION.queries.desktop, () => {
        const cards = Array.from(sectionRef.current?.querySelectorAll('.split-block-card') || []);
        const cleanups = [];

        cards.forEach((card) => {
          const title = card.querySelector('.split-block-title');
          const arrow = card.querySelector('.split-block-arrow');
          const splitChars = title ? new SplitText(title, { type: 'chars' }) : null;

          const onEnter = () => {
            if (splitChars?.chars?.length) {
              gsap.to(splitChars.chars, {
                y: -8,
                duration: 0.35,
                stagger: 0.012,
                ease: MOTION.ease.out,
                overwrite: 'auto',
              });
            }
            if (arrow) {
              gsap.to(arrow, { x: 6, duration: 0.3, ease: MOTION.ease.out, overwrite: 'auto' });
            }
          };

          const onLeave = () => {
            if (splitChars?.chars?.length) {
              gsap.to(splitChars.chars, {
                y: 0,
                duration: 0.35,
                stagger: 0.01,
                ease: MOTION.ease.out,
                overwrite: 'auto',
              });
            }
            if (arrow) {
              gsap.to(arrow, { x: 0, duration: 0.3, ease: MOTION.ease.out, overwrite: 'auto' });
            }
          };

          card.addEventListener('mouseenter', onEnter);
          card.addEventListener('mouseleave', onLeave);
          cleanups.push(() => {
            card.removeEventListener('mouseenter', onEnter);
            card.removeEventListener('mouseleave', onLeave);
            splitChars?.revert();
          });
        });

        return () => cleanups.forEach((fn) => fn());
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="split-blocks-section topo-bg" aria-label="Work pathways">
      <div className="split-stage">
        <div className="split-flank split-flank--left">
          <MediaSlot
            caption="Production Storefronts"
            subcaption="MERN · Payments · Admin"
            aspectRatio="3 / 4"
            tone="night"
            badge="01"
            accentOutline
          />
        </div>

        <div className="split-blocks-grid">
          {SPLIT_BLOCKS.map((item) => (
            <a
              key={item.top}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget(item.targetId);
              }}
              className="split-block-card"
            >
              <h2 className="split-block-title">
                <span className="split-line-1">{item.top}</span>
                <span className="split-line-2 split-block-accent">
                  {item.bottom}
                  <svg
                    className="split-scribble-svg"
                    viewBox="0 0 220 18"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      className="split-scribble-path"
                      d="M4 12 C54 4, 118 16, 174 7 C192 4, 206 9, 216 6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>
              <p className="split-block-desc">{item.desc}</p>
              <span className="split-block-cta split-cta-sweep">
                <RollingText>{item.cta}</RollingText>
                <ArrowRight size={18} className="split-block-arrow" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>

        <div className="split-flank split-flank--right">
          <MediaSlot
            caption="Open-Source Lab"
            subcaption="ESP32 · Computer Vision · CLI"
            aspectRatio="3 / 4"
            tone="forest"
            badge="02"
            accentOutline
          />
        </div>
      </div>
    </section>
  );
}
