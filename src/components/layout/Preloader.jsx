import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  gsap,
  MOTION,
  getLenisInstance,
  refreshScrollTriggers,
  shouldReduceMotion,
} from '../../config/motion';

const INTRO_VIDEO_SRC = '/assets/sumit-intro.mp4';

function isIntroSkipped() {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('skipIntro') === '1';
  } catch {
    return false;
  }
}

export default function Preloader({ onComplete }) {
  const overlayRef = useRef(null);
  const videoRef = useRef(null);
  const exitTlRef = useRef(null);
  const isExitingRef = useRef(false);
  const hasCompletedRef = useRef(false);
  const hasAttemptedPlayRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const [visible, setVisible] = useState(() => !isIntroSkipped());

  const notifyReveal = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    onCompleteRef.current?.();
  }, []);

  const startTransitionOut = useCallback(() => {
    if (isExitingRef.current) return;
    isExitingRef.current = true;

    const overlayEl = overlayRef.current;
    const reduced = shouldReduceMotion();

    if (!overlayEl) {
      document.documentElement.classList.remove('is-intro-active');
      document.body.style.overflow = '';
      getLenisInstance()?.start();
      notifyReveal();
      setVisible(false);
      refreshScrollTriggers();
      return;
    }

    overlayEl.style.pointerEvents = 'none';

    const tl = gsap.timeline({
      onComplete: () => {
        document.documentElement.classList.remove('is-intro-active');
        document.body.style.overflow = '';
        getLenisInstance()?.start();
        notifyReveal();
        setVisible(false);
        refreshScrollTriggers();
      },
    });
    exitTlRef.current = tl;

    // Trigger hero/navbar entrance just as the dark intro overlay begins fading
    tl.call(notifyReveal, [], 0.06);

    if (reduced) {
      tl.to(
        overlayEl,
        {
          opacity: 0,
          duration: MOTION.preloader.reducedFadeDuration,
          ease: 'power1.out',
        },
        0
      );
      return;
    }

    tl.to(
      overlayEl,
      {
        opacity: 0,
        duration: MOTION.preloader.fadeDuration,
        ease: MOTION.preloader.fadeEase,
      },
      0
    );
  }, [notifyReveal]);

  useLayoutEffect(() => {
    if (!visible) return undefined;
    document.documentElement.classList.add('is-intro-active');
    document.body.style.overflow = 'hidden';
    return () => {
      document.documentElement.classList.remove('is-intro-active');
      document.body.style.overflow = '';
    };
  }, [visible]);

  useEffect(() => {
    if (!visible) {
      notifyReveal();
      return undefined;
    }

    document.documentElement.classList.add('is-intro-active');
    document.body.style.overflow = 'hidden';
    getLenisInstance()?.stop();

    const video = videoRef.current;
    if (!video) {
      startTransitionOut();
      return () => {
        document.documentElement.classList.remove('is-intro-active');
        document.body.style.overflow = '';
        getLenisInstance()?.start();
      };
    }

    video.muted = true;
    video.defaultMuted = true;
    video.playsInline = true;
    video.loop = false;

    let startupTimer = null;
    let maxPlaybackTimer = null;

    const clearTimers = () => {
      if (startupTimer) {
        clearTimeout(startupTimer);
        startupTimer = null;
      }
      if (maxPlaybackTimer) {
        clearTimeout(maxPlaybackTimer);
        maxPlaybackTimer = null;
      }
    };

    const scheduleMaxWatchdog = () => {
      if (maxPlaybackTimer || isExitingRef.current) return;
      const durationMs =
        Number.isFinite(video.duration) && video.duration > 0
          ? Math.ceil(video.duration * 1000) + 1800
          : MOTION.preloader.maxPlaybackMs;
      maxPlaybackTimer = setTimeout(() => {
        startTransitionOut();
      }, durationMs);
    };

    const handlePlaying = () => {
      if (startupTimer) {
        clearTimeout(startupTimer);
        startupTimer = null;
      }
      scheduleMaxWatchdog();
    };

    const handleTimeUpdate = () => {
      if (video.currentTime > 0 && startupTimer) {
        clearTimeout(startupTimer);
        startupTimer = null;
        scheduleMaxWatchdog();
      }
    };

    const tryPlay = () => {
      if (isExitingRef.current || video.ended) return;
      if (!video.paused) {
        handlePlaying();
        return;
      }
      hasAttemptedPlayRef.current = true;
      try {
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch((err) => {
            if (err?.name === 'AbortError') return;
            startTransitionOut();
          });
        }
      } catch {
        startTransitionOut();
      }
    };

    const handleCanPlay = () => {
      if (!hasAttemptedPlayRef.current || video.paused) {
        tryPlay();
      }
    };

    video.addEventListener('playing', handlePlaying);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('canplay', handleCanPlay);

    startupTimer = setTimeout(() => {
      if (!isExitingRef.current && (video.paused || video.currentTime === 0)) {
        startTransitionOut();
      }
    }, MOTION.preloader.autoplayWaitMs);

    tryPlay();

    return () => {
      clearTimers();
      hasAttemptedPlayRef.current = false;
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('canplay', handleCanPlay);
      exitTlRef.current?.kill();
      exitTlRef.current = null;
      document.documentElement.classList.remove('is-intro-active');
      document.body.style.overflow = '';
      getLenisInstance()?.start();
    };
  }, [visible, notifyReveal, startTransitionOut]);

  if (!visible) return null;

  return (
    <div
      ref={overlayRef}
      className="preloader-curtain"
      role="status"
      aria-label="Sumit Vishnu portfolio intro video"
    >
      <video
        ref={videoRef}
        className="preloader-video"
        src={INTRO_VIDEO_SRC}
        autoPlay
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        controlsList="nodownload nofullscreen noremoteplayback"
        onEnded={startTransitionOut}
        onError={startTransitionOut}
      />
    </div>
  );
}
