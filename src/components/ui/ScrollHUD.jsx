import { useEffect, useRef } from 'react';
import { ArrowUp } from 'lucide-react';
import { MOTION } from '../../config/motion';
import {
  getEngineState,
  subscribeEngineState,
  subscribeScrollProgress,
  goTo,
} from '../../lib/scroll/engine';

export default function ScrollHUD() {
  const bgLayerRef = useRef(null);
  const progressFillRef = useRef(null);
  const backToTopRef = useRef(null);

  useEffect(() => {
    const initial = getEngineState();
    if (bgLayerRef.current) {
      bgLayerRef.current.dataset.activeBg = initial.activeBg || 'topo';
    }

    const unsubState = subscribeEngineState((next) => {
      if (bgLayerRef.current) {
        const bg = next.activeBg || 'topo';
        if (bgLayerRef.current.dataset.activeBg !== bg) {
          bgLayerRef.current.dataset.activeBg = bg;
        }
      }
    });

    const unsubProgress = subscribeScrollProgress((progress, scrollY) => {
      if (progressFillRef.current) {
        progressFillRef.current.style.transform = `scaleX(${progress})`;
      }
      if (backToTopRef.current) {
        backToTopRef.current.classList.toggle(
          'is-visible',
          scrollY > MOTION.distances.backToTopThreshold
        );
      }
    });

    return () => {
      unsubState();
      unsubProgress();
    };
  }, []);

  return (
    <>
      {/* React Bits backdrop crossfade layer synced to panel data-bg */}
      <div ref={bgLayerRef} className="site-bg-layer" data-active-bg="topo" aria-hidden="true">
        <div className="site-bg-layer__topo" />
        <div className="site-bg-layer__grid" />
      </div>

      {/* Top 2px accent progress bar */}
      <div className="scroll-progress-track" aria-hidden="true">
        <div
          ref={progressFillRef}
          className="scroll-progress-fill"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Subtle ambient grain */}
      <div className="ambient-grain-overlay" aria-hidden="true" />

      {/* Back to top */}
      <button
        ref={backToTopRef}
        type="button"
        className="back-to-top-btn"
        onClick={() => goTo(0)}
        aria-label="Scroll back to top"
        data-cursor="interactive"
        data-cursor-label="TOP"
      >
        <ArrowUp size={18} strokeWidth={2.2} />
      </button>
    </>
  );
}
