import { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { gsap, useGSAP, ScrollTrigger, MOTION, scrollToTarget } from '../../config/motion';
import { goToPanel, isHeroPanelActive, subscribeHeroActive } from '../../config/heroSnap';

const HOME_SECTIONS = [
  { id: 'home', label: 'Hero' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'opensource', label: 'Open Source' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'nyxora', label: 'Nyxora' },
  { id: 'contact', label: 'Contact' },
];

/**
 * Global scroll progress bar, active section indicator dots (Home),
 * back-to-top button with rotating progress ring, and subtle film grain overlay.
 */
export default function ScrollHUD({ showSectionDots = false }) {
  const hudRef = useRef(null);
  const progressBarRef = useRef(null);
  const ringCircleRef = useRef(null);
  const ringSvgRef = useRef(null);
  const [activeId, setActiveId] = useState('home');
  const [showBackTop, setShowBackTop] = useState(false);

  useEffect(() => {
    return subscribeHeroActive((isHero) => {
      if (showSectionDots && isHero) {
        setActiveId('home');
      }
    });
  }, [showSectionDots]);

  const circumference = 2 * Math.PI * 19;

  useGSAP(
    () => {
      const progressTrig = ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          const p = self.progress;
          if (progressBarRef.current) {
            gsap.set(progressBarRef.current, { scaleX: p });
          }
          if (ringCircleRef.current) {
            ringCircleRef.current.style.strokeDashoffset = `${circumference * (1 - p)}`;
          }
          if (ringSvgRef.current) {
            gsap.set(ringSvgRef.current, { rotation: p * 360 });
          }
          const shouldShowTop = window.scrollY > MOTION.distances.backToTopThreshold;
          setShowBackTop((prev) => (prev === shouldShowTop ? prev : shouldShowTop));
        },
      });

      const dotTriggers = [];
      if (showSectionDots) {
        HOME_SECTIONS.forEach(({ id }) => {
          const el = document.getElementById(id);
          if (!el) return;
          dotTriggers.push(
            ScrollTrigger.create({
              trigger: el,
              start: 'top 52%',
              end: 'bottom 52%',
              onEnter: () => {
                if (!isHeroPanelActive() || id === 'home') setActiveId(id);
              },
              onEnterBack: () => {
                if (!isHeroPanelActive() || id === 'home') setActiveId(id);
              },
            })
          );
        });
      }

      return () => {
        progressTrig.kill();
        dotTriggers.forEach((t) => t.kill());
      };
    },
    { scope: hudRef, dependencies: [showSectionDots] }
  );

  return (
    <div ref={hudRef} className="scroll-hud-layer">
      {/* Subtle 2px top scroll progress bar */}
      <div className="scroll-progress-track" aria-hidden="true">
        <div ref={progressBarRef} className="scroll-progress-fill" />
      </div>

      {/* Global film-grain overlay (<= 0.04 opacity) */}
      {MOTION.toggles.grain && <div className="ambient-grain-overlay" aria-hidden="true" />}

      {/* Desktop active section indicator dots on Home */}
      {showSectionDots && (
        <nav className="section-dots-nav" aria-label="Section progress navigation">
          {HOME_SECTIONS.map((sec) => {
            const isActive = activeId === sec.id;
            return (
              <button
                key={sec.id}
                type="button"
                aria-label={`Jump to ${sec.label}`}
                aria-current={isActive ? 'location' : undefined}
                onClick={() => {
                  if (!goToPanel(sec.id, 24)) scrollToTarget(sec.id, 24);
                }}
                className={`section-dot-btn ${isActive ? 'is-active' : ''}`}
              >
                <span className="section-dot-tooltip">{sec.label}</span>
                <span className="section-dot-pip" aria-hidden="true" />
              </button>
            );
          })}
        </nav>
      )}

      {/* Back to top with rotating SVG progress ring */}
      <button
        type="button"
        onClick={() => {
          if (!goToPanel('home', 0)) scrollToTarget(0);
        }}
        aria-label="Back to top"
        className={`back-to-top-btn ${showBackTop ? 'is-visible' : ''}`}
      >
        <svg
          ref={ringSvgRef}
          className="back-to-top-ring"
          viewBox="0 0 44 44"
          width="44"
          height="44"
          aria-hidden="true"
        >
          <circle
            className="back-to-top-track"
            cx="22"
            cy="22"
            r="19"
            fill="none"
            strokeWidth="2"
          />
          <circle
            ref={ringCircleRef}
            className="back-to-top-arc"
            cx="22"
            cy="22"
            r="19"
            fill="none"
            strokeWidth="2"
            strokeDasharray={circumference}
            strokeDashoffset={circumference}
          />
        </svg>
        <ArrowUp size={16} className="back-to-top-icon" aria-hidden="true" />
      </button>
    </div>
  );
}
