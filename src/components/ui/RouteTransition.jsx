import { useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { gsap, MOTION, getLenisInstance, refreshScrollTriggers } from '../../config/motion';
import { RouteTransitionContext } from '../../context/uiContexts';

export function RouteTransitionProvider({ children }) {
  const navigate = useNavigate();
  const curtainRef = useRef(null);
  const flipSnapshotRef = useRef(null);
  const isTransitioningRef = useRef(false);

  const captureSnapshot = (sourceEl, projectId) => {
    if (!sourceEl) return null;
    const rect = sourceEl.getBoundingClientRect();
    return {
      projectId,
      left: rect.left,
      top: rect.top,
      width: rect.width,
      height: rect.height,
      capturedAt: performance.now(),
    };
  };

  const navigateWithTransition = useCallback(
    (to, { state, sourceEl, projectId } = {}) => {
      if (sourceEl && projectId) {
        flipSnapshotRef.current = captureSnapshot(sourceEl, projectId);
      } else {
        flipSnapshotRef.current = null;
      }

      const reduced = window.matchMedia(MOTION.queries.reduced).matches;
      const curtain = curtainRef.current;

      const resetScroll = () => {
        const lenis = getLenisInstance();
        if (lenis) lenis.scrollTo(0, { immediate: true });
        else window.scrollTo(0, 0);
      };

      if (!MOTION.toggles.routeCurtain || reduced || !curtain || isTransitioningRef.current) {
        navigate(to, { state });
        if (!state?.scrollTo) resetScroll();
        refreshScrollTriggers();
        return;
      }

      isTransitioningRef.current = true;
      const wipeDur = MOTION.routeTransition.duration;

      gsap
        .timeline({
          onComplete: () => {
            isTransitioningRef.current = false;
            gsap.set(curtain, { display: 'none', clearProps: 'transform' });
            refreshScrollTriggers();
          },
        })
        .set(curtain, { display: 'flex', yPercent: 100 })
        .to(curtain, {
          yPercent: 0,
          duration: wipeDur,
          ease: MOTION.ease.wipe,
          onComplete: () => {
            navigate(to, { state });
            if (!state?.scrollTo) resetScroll();
          },
        })
        .to(curtain, {
          yPercent: -100,
          duration: wipeDur,
          delay: 0.05,
          ease: MOTION.ease.wipe,
        });
    },
    [navigate]
  );

  const consumeFlipSnapshot = useCallback((projectId) => {
    const snap = flipSnapshotRef.current;
    flipSnapshotRef.current = null;
    if (!snap || snap.projectId !== projectId) return null;
    if (performance.now() - snap.capturedAt > 3000) return null;
    return snap;
  }, []);

  return (
    <RouteTransitionContext.Provider value={{ navigateWithTransition, consumeFlipSnapshot }}>
      {children}
      <div ref={curtainRef} className="route-curtain" aria-hidden="true">
        <span className="route-curtain-mark">SV</span>
      </div>
    </RouteTransitionContext.Provider>
  );
}
