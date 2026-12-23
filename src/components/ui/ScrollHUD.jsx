import { useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { gsap, useGSAP, ScrollTrigger, MOTION, scrollToTarget } from '../../config/motion';
import { goToPanel } from '../../config/heroSnap';

/**
 * Global 2px accent scroll progress bar, back-to-top button with SVG progress
 * ring (>600px), and subtle film grain overlay.
 */
export default function ScrollHUD() {
  const hudRef = useRef(null);
  const progressBarRef = useRef(null);
  const ringCircleRef = useRef(null);
  const ringSvgRef = useRef(null);
  const [showBackTop, setShowBackTop] = useState(false);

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

      return () => {
        progressTrig.kill();
      };
    },
    { scope: hudRef }
  );

  return (
    <div ref={hudRef} className="scroll-hud-layer">
      {/* 2px top accent scroll progress bar */}
      <div className="scroll-progress-track" aria-hidden="true">
        <div ref={progressBarRef} className="scroll-progress-fill" />
      </div>

      {/* Global film-grain overlay (<= 0.04 opacity) */}
      {MOTION.toggles.grain && <div className="ambient-grain-overlay" aria-hidden="true" />}

      {/* Back to top with SVG progress ring after 600px */}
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
