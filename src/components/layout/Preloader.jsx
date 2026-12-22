import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP, MOTION, getLenisInstance, isFxForced, shouldReduceMotion } from '../../config/motion';
import Signature from '../ui/Signature';

export default function Preloader({ onComplete }) {
  const preloaderRef = useRef(null);
  const [percent, setPercent] = useState(0);
  const [visible, setVisible] = useState(() => {
    if (isFxForced()) return false;
    try {
      return !sessionStorage.getItem('sv_preloaded');
    } catch {
      return true;
    }
  });

  useEffect(() => {
    if (!visible) return;
    document.body.style.overflow = 'hidden';
    getLenisInstance()?.stop();
    return () => {
      document.body.style.overflow = '';
      getLenisInstance()?.start();
    };
  }, [visible]);

  useGSAP(
    () => {
      if (!visible || !preloaderRef.current) {
        onComplete?.();
        return;
      }

      const reduced = shouldReduceMotion();

      const markDone = () => {
        try {
          sessionStorage.setItem('sv_preloaded', '1');
        } catch {
          // ignore storage errors
        }
        document.body.style.overflow = '';
        getLenisInstance()?.start();
        setVisible(false);
        onComplete?.();
      };

      if (reduced) {
        markDone();
        return;
      }

      let fontsReady = false;
      Promise.resolve(document.fonts?.ready).finally(() => {
        fontsReady = true;
      });

      const counter = { value: 0 };
      const tl = gsap.timeline();

      tl.to(counter, {
        value: 100,
        snap: { value: 1 },
        duration: MOTION.preloader.counterDuration,
        ease: MOTION.ease.inOut,
        onUpdate: () => setPercent(counter.value),
      }).to(
        '.preloader-bar-fill',
        {
          scaleX: 1,
          duration: MOTION.preloader.counterDuration,
          ease: MOTION.ease.inOut,
        },
        0
      );

      const exitTl = gsap.timeline({ paused: true, onComplete: markDone });
      exitTl
        .to('.preloader-sig', {
          y: -28,
          scale: 0.65,
          opacity: 0,
          duration: 0.55,
          ease: MOTION.ease.expo,
        })
        .to(
          '.preloader-slide-text',
          {
            yPercent: -115,
            duration: 0.55,
            stagger: 0.06,
            ease: MOTION.ease.expo,
          },
          0
        )
        .to(
          preloaderRef.current,
          {
            clipPath: 'inset(0% 0% 100% 0%)',
            duration: MOTION.preloader.wipeDuration,
            ease: MOTION.ease.wipe,
          },
          '-=0.25'
        );

      const runExitWhenReady = () => {
        if (fontsReady) {
          exitTl.play();
        } else {
          Promise.resolve(document.fonts?.ready).finally(() => exitTl.play());
        }
      };

      tl.call(runExitWhenReady);
    },
    { scope: preloaderRef }
  );

  if (!visible) return null;

  return (
    <div
      ref={preloaderRef}
      className="preloader-curtain"
      role="status"
      aria-label="Loading Sumit Vishnu portfolio"
    >
      <div className="preloader-inner">
        <div className="preloader-sig-wrap">
          <Signature
            size="6.5rem"
            color="var(--color-accent)"
            animateOn="none"
            rotateEnd={-8}
            className="preloader-sig"
          />
        </div>
        <div className="preloader-mask">
          <span className="preloader-label preloader-slide-text">Loading Sumit</span>
        </div>
        <div className="preloader-bar" aria-hidden="true">
          <div className="preloader-bar-fill" />
        </div>
        <div className="preloader-mask preloader-mask--right">
          <span className="preloader-counter preloader-slide-text" aria-hidden="true">
            {String(percent).padStart(2, '0')}%
          </span>
        </div>
      </div>
    </div>
  );
}
