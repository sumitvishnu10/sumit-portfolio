import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { gsap, MOTION } from '../../config/motion';
import { ToastContext } from '../../context/uiContexts';

export function ToastProvider({ children }) {
  const [message, setMessage] = useState('');
  const [visible, setVisible] = useState(false);
  const toastRef = useRef(null);
  const timerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setMessage(msg);
    setVisible(true);
    clearTimeout(timerRef.current);

    const reduced = window.matchMedia(MOTION.queries.reducedMotion).matches;
    requestAnimationFrame(() => {
      if (!toastRef.current) return;
      if (reduced) {
        gsap.set(toastRef.current, { opacity: 1, y: 0 });
      } else {
        gsap.fromTo(
          toastRef.current,
          { opacity: 0, y: 20, scale: 0.96 },
          { opacity: 1, y: 0, scale: 1, duration: 0.35, ease: MOTION.ease.pop, overwrite: 'auto' }
        );
      }
    });

    timerRef.current = setTimeout(() => {
      if (!toastRef.current || reduced) {
        setVisible(false);
        return;
      }
      gsap.to(toastRef.current, {
        opacity: 0,
        y: 12,
        duration: 0.25,
        ease: MOTION.ease.out,
        onComplete: () => setVisible(false),
      });
    }, 2400);
  }, []);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {visible && (
        <div
          ref={toastRef}
          className="toast-pill"
          role="status"
          aria-live="polite"
        >
          <CheckCircle2 size={16} aria-hidden="true" />
          <span>{message}</span>
        </div>
      )}
    </ToastContext.Provider>
  );
}
