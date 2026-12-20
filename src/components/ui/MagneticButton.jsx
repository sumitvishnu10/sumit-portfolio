import { useRef } from 'react';
import { gsap, useGSAP, MOTION } from '../../config/motion';

export default function MagneticButton({
  children,
  className = '',
  onClick,
  style = {},
  type = 'button',
  ...props
}) {
  const ref = useRef(null);

  useGSAP(
    () => {
      const element = ref.current;
      if (!element) return;

      const mm = gsap.matchMedia();
      mm.add(`${MOTION.queries.finePointer} and ${MOTION.queries.allowMotion}`, () => {
        const xTo = gsap.quickTo(element, 'x', { duration: 0.45, ease: MOTION.ease.out });
        const yTo = gsap.quickTo(element, 'y', { duration: 0.45, ease: MOTION.ease.out });

        const mouseMove = (e) => {
          const { height, width, left, top } = element.getBoundingClientRect();
          const x = e.clientX - (left + width / 2);
          const y = e.clientY - (top + height / 2);
          const maxPull = 6;
          xTo(Math.max(-maxPull, Math.min(maxPull, x * 0.12)));
          yTo(Math.max(-maxPull, Math.min(maxPull, y * 0.12)));
        };

        const mouseLeave = () => {
          gsap.to(element, {
            x: 0,
            y: 0,
            scale: 1,
            duration: 0.5,
            ease: 'elastic.out(1, 0.35)',
          });
        };

        const mouseDown = () => {
          gsap.to(element, { scale: 0.96, duration: 0.12, ease: 'power2.out' });
        };

        const mouseUp = () => {
          gsap.to(element, { scale: 1, duration: 0.25, ease: MOTION.ease.pop });
        };

        element.addEventListener('mousemove', mouseMove);
        element.addEventListener('mouseleave', mouseLeave);
        element.addEventListener('mousedown', mouseDown);
        element.addEventListener('mouseup', mouseUp);

        return () => {
          element.removeEventListener('mousemove', mouseMove);
          element.removeEventListener('mouseleave', mouseLeave);
          element.removeEventListener('mousedown', mouseDown);
          element.removeEventListener('mouseup', mouseUp);
        };
      });
    },
    { scope: ref }
  );

  return (
    <button
      ref={ref}
      type={type}
      className={`magnetic clickable ${className}`.trim()}
      onClick={onClick}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '0.5rem',
        minHeight: '44px',
        padding: '12px 28px',
        backgroundColor: 'var(--color-text)',
        color: 'var(--color-bg)',
        border: 'none',
        borderRadius: '50px',
        fontSize: '0.82rem',
        fontFamily: 'var(--font-body)',
        fontWeight: 600,
        textTransform: 'uppercase',
        letterSpacing: '0.1em',
        ...style,
      }}
      {...props}
    >
      {children}
    </button>
  );
}
