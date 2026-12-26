import { useRef, useState } from 'react';
import { gsap, useGSAP, MOTION, getQuery } from '../../config/motion';

/**
 * Fine-pointer dot + ring follower cursor:
 * - "View" on project/work cards
 * - "Drag" on draggable marquee rows
 * - "Open" on links/buttons
 * - Shrinks on copyable text elements
 * - Hides over inputs
 */
export default function CustomCursor() {
  const cursorRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [label, setLabel] = useState('');
  const [mode, setMode] = useState('default'); // default | badge | text | hidden

  useGSAP(
    () => {
      if (!MOTION.toggles.cursorFollower) return;
      const mm = gsap.matchMedia();

      mm.add(getQuery('finePointer'), () => {
        const dot = dotRef.current;
        const ring = ringRef.current;
        if (!dot || !ring) return;

        gsap.set([dot, ring], { xPercent: -50, yPercent: -50, opacity: 0 });

        const dotX = gsap.quickTo(dot, 'x', { duration: 0.1, ease: 'power3.out' });
        const dotY = gsap.quickTo(dot, 'y', { duration: 0.1, ease: 'power3.out' });
        const ringX = gsap.quickTo(ring, 'x', { duration: 0.3, ease: 'power3.out' });
        const ringY = gsap.quickTo(ring, 'y', { duration: 0.3, ease: 'power3.out' });

        let visible = false;
        let rafPending = false;
        let lastTarget = null;
        let currentKey = 'default|';

        const resolveState = (el) => {
          if (!el) return { nextMode: 'default', nextLabel: '' };
          if (el.closest('input, textarea, select, [contenteditable="true"], .menu-overlay, .resume-modal-overlay, .hero-stage')) {
            return { nextMode: 'hidden', nextLabel: '' };
          }
          if (el.closest('.hof-card, .mfs-scatter-card, .gh-card, .split-block-card, .split-flank, [data-cursor="view"]')) {
            return { nextMode: 'badge', nextLabel: 'View' };
          }
          if (el.closest('.hof-track-viewport')) {
            return { nextMode: 'badge', nextLabel: 'Scroll' };
          }
          if (el.closest('.marquee-viewport')) {
            return { nextMode: 'badge', nextLabel: 'Drag' };
          }
          if (el.closest('a, button, [role="tab"]')) {
            return { nextMode: 'badge', nextLabel: 'Open' };
          }
          if (el.closest('p, blockquote, h1, h2, h3')) {
            return { nextMode: 'text', nextLabel: '' };
          }
          return { nextMode: 'default', nextLabel: '' };
        };

        const onPointerMove = (e) => {
          if (!visible) {
            visible = true;
            gsap.to([dot, ring], { opacity: 1, duration: 0.25, overwrite: 'auto' });
          }

          dotX(e.clientX);
          dotY(e.clientY);
          ringX(e.clientX);
          ringY(e.clientY);
          lastTarget = e.target;

          if (!rafPending) {
            rafPending = true;
            requestAnimationFrame(() => {
              rafPending = false;
              const { nextMode, nextLabel } = resolveState(lastTarget);
              const key = `${nextMode}|${nextLabel}`;
              if (key !== currentKey) {
                currentKey = key;
                setMode(nextMode);
                setLabel(nextLabel);
              }
            });
          }
        };

        const onPointerLeave = () => {
          visible = false;
          gsap.to([dot, ring], { opacity: 0, duration: 0.2, overwrite: 'auto' });
        };

        window.addEventListener('pointermove', onPointerMove, { passive: true });
        document.addEventListener('pointerleave', onPointerLeave);

        return () => {
          window.removeEventListener('pointermove', onPointerMove);
          document.removeEventListener('pointerleave', onPointerLeave);
        };
      });
    },
    { scope: cursorRef }
  );

  return (
    <div ref={cursorRef} className="custom-cursor-layer" aria-hidden="true">
      <div ref={ringRef} className={`cursor-ring cursor-ring--${mode}`}>
        {label && <span className="cursor-ring-label">{label}</span>}
      </div>
      <div
        ref={dotRef}
        className={`cursor-dot ${mode === 'hidden' || mode === 'badge' ? 'is-muted' : ''}`}
      />
    </div>
  );
}
