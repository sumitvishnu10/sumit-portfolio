import { useRef } from 'react';
import { gsap, useGSAP, MOTION } from '../../config/motion';

/**
 * Renders Sumit Vishnu's actual handwritten signature (804x1172 RGBA mask)
 * controlled via CSS `color` and revealed left-to-right with a GSAP clip-path wipe.
 */
export default function Signature({
  className = '',
  size = '5rem',
  color = 'currentColor',
  animateOn = 'scroll', // 'scroll' | 'mount' | 'none'
  triggered = true,
  triggerClosest,
  rotateStart = MOTION.signature.rotateStart,
  rotateEnd = MOTION.signature.rotateEnd,
}) {
  const wrapRef = useRef(null);
  const resolvedHeight = typeof size === 'number' ? `${size}rem` : size;

  useGSAP(
    () => {
      const el = wrapRef.current;
      if (!el) return;

      const reduced = window.matchMedia(MOTION.queries.reduced).matches;

      if (animateOn === 'none' || reduced) {
        gsap.set(el, {
          clipPath: 'inset(0% 0% 0% 0%)',
          rotation: rotateEnd,
          y: 0,
          opacity: 1,
        });
        return;
      }

      if (!triggered) {
        gsap.set(el, {
          clipPath: 'inset(0% 100% 0% 0%)',
          rotation: rotateStart,
          y: MOTION.signature.yStart,
        });
        return;
      }

      const tweenVars = {
        clipPath: 'inset(0% 0% 0% 0%)',
        rotation: rotateEnd,
        y: 0,
        duration: MOTION.signature.duration,
        ease: MOTION.signature.ease,
      };

      if (animateOn === 'scroll') {
        const trigEl = triggerClosest ? el.closest(triggerClosest) || el : el;
        tweenVars.scrollTrigger = {
          trigger: trigEl,
          start: 'top 85%',
          once: true,
          invalidateOnRefresh: true,
        };
      }

      gsap.fromTo(
        el,
        {
          clipPath: 'inset(0% 100% 0% 0%)',
          rotation: rotateStart,
          y: MOTION.signature.yStart,
        },
        tweenVars
      );
    },
    { scope: wrapRef, dependencies: [animateOn, triggered, triggerClosest, rotateStart, rotateEnd] }
  );

  return (
    <div
      ref={wrapRef}
      role="img"
      aria-label="Sumit Vishnu signature"
      className={`signature-mark ${className}`.trim()}
      style={{
        height: resolvedHeight,
        color,
      }}
    >
      <img
        src="/signature/signature.png"
        alt=""
        aria-hidden="true"
        className="signature-ghost"
      />
      <span className="signature-ink" aria-hidden="true" />
    </div>
  );
}
