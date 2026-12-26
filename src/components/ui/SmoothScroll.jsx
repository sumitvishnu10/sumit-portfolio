import { useEffect } from 'react';
import { shouldReduceMotion } from '../../config/motion';

const WIPE_SELECTOR =
  '.btn, .btn-solid, .btn-outline, .fb-cta, .sc-cta, .footer-say-hello, .footer-copy-btn, .header-menu-btn, .header-resume-btn';

/**
 * Global interactive button directional fill-wipe handler.
 * Smooth scrolling (Lenis) is owned exclusively by src/lib/scroll/engine.js.
 */
export default function SmoothScroll({ children }) {
  useEffect(() => {
    const reduceMotion = shouldReduceMotion();

    const handleBtnPointerEnter = (e) => {
      if (reduceMotion) return;
      const btn = e.target?.closest?.(WIPE_SELECTOR);
      if (!btn || btn.classList.contains('btn-no-wipe')) return;
      const rect = btn.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      const xStr = `${x.toFixed(1)}%`;
      const yStr = `${y.toFixed(1)}%`;
      btn.style.setProperty('--wipe-x', xStr);
      btn.style.setProperty('--wipe-y', yStr);
      btn.style.setProperty('--ripple-x', xStr);
      btn.style.setProperty('--ripple-y', yStr);
    };

    document.addEventListener('pointerenter', handleBtnPointerEnter, true);

    return () => {
      document.removeEventListener('pointerenter', handleBtnPointerEnter, true);
    };
  }, []);

  return children;
}
