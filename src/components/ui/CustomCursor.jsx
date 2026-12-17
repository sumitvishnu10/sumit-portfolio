import { useEffect, useState, useRef } from 'react';
import { gsap, useGSAP, MOTION } from '../../config/motion';

export default function CustomCursor() {
  const [hasMouse, setHasMouse] = useState(
    () => window.matchMedia(MOTION.queries.finePointer).matches
  );

  const containerRef = useRef(null);
  const mainCursorRef = useRef(null);
  const trailCursorRef = useRef(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOTION.queries.finePointer);
    const handleMediaChange = (e) => setHasMouse(e.matches);
    mediaQuery.addEventListener('change', handleMediaChange);
    return () => mediaQuery.removeEventListener('change', handleMediaChange);
  }, []);

  useGSAP(
    () => {
      if (!hasMouse || !mainCursorRef.current || !trailCursorRef.current) return;

      const mm = gsap.matchMedia();
      mm.add(`${MOTION.queries.finePointer} and ${MOTION.queries.allowMotion}`, () => {
        gsap.set([mainCursorRef.current, trailCursorRef.current], { x: -100, y: -100 });

        const xTo = gsap.quickTo(mainCursorRef.current, 'x', { duration: 0.05, ease: MOTION.ease.out });
        const yTo = gsap.quickTo(mainCursorRef.current, 'y', { duration: 0.05, ease: MOTION.ease.out });
        const xToTrail = gsap.quickTo(trailCursorRef.current, 'x', { duration: 0.2, ease: MOTION.ease.out });
        const yToTrail = gsap.quickTo(trailCursorRef.current, 'y', { duration: 0.2, ease: MOTION.ease.out });

        const onMouseMove = (e) => {
          xTo(e.clientX);
          yTo(e.clientY);
          xToTrail(e.clientX);
          yToTrail(e.clientY);
        };

        const onMouseDown = () => {
          gsap.to(trailCursorRef.current, {
            scale: 0.85,
            duration: 0.15,
            ease: MOTION.ease.out,
            yoyo: true,
            repeat: 1,
            overwrite: 'auto',
          });
        };

        const getInteractiveTarget = (element) =>
          element?.closest('a, button, input, textarea, [role="button"], .clickable, .cursor-pointer, .project-card');

        const onMouseOver = (e) => {
          if (getInteractiveTarget(e.target)) {
            trailCursorRef.current?.classList.add('is-pointer');
            mainCursorRef.current?.classList.add('is-pointer');
          }
        };

        const onMouseOut = (e) => {
          const target = getInteractiveTarget(e.target);
          const relatedTarget = getInteractiveTarget(e.relatedTarget);
          if (target && target !== relatedTarget) {
            trailCursorRef.current?.classList.remove('is-pointer');
            mainCursorRef.current?.classList.remove('is-pointer');
          }
        };

        window.addEventListener('mousemove', onMouseMove);
        window.addEventListener('mousedown', onMouseDown);
        document.body.addEventListener('mouseover', onMouseOver);
        document.body.addEventListener('mouseout', onMouseOut);

        return () => {
          window.removeEventListener('mousemove', onMouseMove);
          window.removeEventListener('mousedown', onMouseDown);
          document.body.removeEventListener('mouseover', onMouseOver);
          document.body.removeEventListener('mouseout', onMouseOut);
        };
      });
    },
    { scope: containerRef, dependencies: [hasMouse] }
  );

  if (!hasMouse) return null;

  return (
    <div ref={containerRef}>
      <div ref={trailCursorRef} aria-hidden="true" className="custom-cursor cursor-ring-container">
        <div className="cursor-ring-element"></div>
      </div>
      <div ref={mainCursorRef} aria-hidden="true" className="custom-cursor cursor-dot-container">
        <div className="cursor-dot-element"></div>
      </div>
    </div>
  );
}
