import { useCallback, useMemo, useRef, useState } from 'react';
import { PROJECTS } from '../data/projects';
import { gsap, useGSAP, ScrollTrigger, MOTION } from '../config/motion';

const THEME_MAP = {
  forest: { bg: '#FCFAF5', text: '#253129', dark: false },
  meadow: { bg: '#E8F0E1', text: '#253129', dark: false },
  sunset: { bg: '#F4E3D7', text: '#253129', dark: false },
  sky: { bg: '#D9E6E4', text: '#253129', dark: false },
  twilight: { bg: '#E1E0EA', text: '#253129', dark: false },
  nyxora: { bg: '#263B2B', text: '#F5F1E8', dark: true },
  night: { bg: '#1E212B', text: '#F5F1E8', dark: true },
};

export function useSnapScroll(stageRef) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDarkHeader, setIsDarkHeader] = useState(false);
  const isAnimatingRef = useRef(false);
  const activeIndexRef = useRef(0);

  const panelsMeta = useMemo(
    () => [
      { index: 0, id: 'home', label: 'Intro', theme: 'forest' },
      { index: 1, id: 'about', label: 'About', theme: 'forest' },
      { index: 2, id: 'skills', label: 'Skills', theme: 'meadow' },
      ...PROJECTS.map((p, idx) => ({
        index: 3 + idx,
        id: `project-${p.id}`,
        label: `${p.num} ${p.title}`,
        theme: 'sunset',
      })),
      { index: 3 + PROJECTS.length, id: 'opensource', label: 'Open Source', theme: 'sky' },
      { index: 4 + PROJECTS.length, id: 'experience', label: 'Experience', theme: 'twilight' },
      { index: 5 + PROJECTS.length, id: 'education', label: 'Credentials', theme: 'forest' },
      { index: 6 + PROJECTS.length, id: 'nyxora', label: 'NYXORA', theme: 'nyxora' },
      { index: 7 + PROJECTS.length, id: 'contact', label: 'Contact', theme: 'night' },
    ],
    []
  );

  const getPanels = useCallback(() => {
    if (!stageRef.current) return [];
    return Array.from(stageRef.current.querySelectorAll('.panel'));
  }, [stageRef]);

  const scrollToPanel = useCallback(
    (target) => {
      const panels = getPanels();
      if (panels.length === 0) return;

      let idx = -1;
      if (typeof target === 'number') {
        idx = Math.max(0, Math.min(panels.length - 1, target));
      } else if (typeof target === 'string') {
        idx = panels.findIndex(
          (p) => p.id === target || p.dataset.panel === target
        );
      }
      if (idx < 0 || !panels[idx]) return;

      const el = panels[idx];
      const reduced = window.matchMedia(MOTION.queries.reducedMotion).matches;
      const targetY = Math.round(el.getBoundingClientRect().top + window.scrollY);

      if (reduced) {
        window.scrollTo(0, targetY);
        setActiveIndex(idx);
        activeIndexRef.current = idx;
        return;
      }

      isAnimatingRef.current = true;
      gsap.to(window, {
        scrollTo: { y: targetY, autoKill: false },
        duration: MOTION.duration.snap,
        ease: MOTION.ease.snap,
        overwrite: 'auto',
        onComplete: () => {
          setTimeout(() => {
            isAnimatingRef.current = false;
          }, 90);
        },
      });
    },
    [getPanels]
  );

  useGSAP(
    () => {
      const panels = getPanels();
      if (panels.length === 0) return;

      const applyTheme = (themeName) => {
        const theme = THEME_MAP[themeName] || THEME_MAP.forest;
        setIsDarkHeader(theme.dark);
        if (window.matchMedia(MOTION.queries.reducedMotion).matches) {
          gsap.set(stageRef.current, { '--panel-bg': theme.bg, '--panel-text': theme.text });
        } else {
          gsap.to(stageRef.current, {
            '--panel-bg': theme.bg,
            '--panel-text': theme.text,
            duration: 0.45,
            ease: MOTION.ease.gentle,
            overwrite: 'auto',
          });
        }
      };

      // Active panel + color theme triggers
      panels.forEach((panel, idx) => {
        ScrollTrigger.create({
          trigger: panel,
          start: 'top 52%',
          end: 'bottom 52%',
          onEnter: () => {
            activeIndexRef.current = idx;
            setActiveIndex(idx);
            applyTheme(panel.dataset.theme);
          },
          onEnterBack: () => {
            activeIndexRef.current = idx;
            setActiveIndex(idx);
            applyTheme(panel.dataset.theme);
          },
        });
      });

      // Top navbar progress bar
      const progressBar = document.querySelector('.nav-progress-bar');
      if (progressBar) {
        gsap.to(progressBar, {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: stageRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
          },
        });
      }

      const mm = gsap.matchMedia();

      // Desktop & non-touch tablet: smooth 1-panel-per-gesture snap with tall-panel natural scroll
      mm.add(`${MOTION.queries.desktopSnap} and ${MOTION.queries.allowMotion}`, () => {
        let wheelCooldownTimer = null;
        let wheelLock = false;

        const findCurrentPanelIndex = () => {
          const mid = window.innerHeight * 0.45;
          for (let i = 0; i < panels.length; i++) {
            const rect = panels[i].getBoundingClientRect();
            if (rect.top <= mid && rect.bottom >= mid) return i;
          }
          return activeIndexRef.current;
        };

        const handleStep = (direction, event) => {
          if (isAnimatingRef.current || wheelLock) {
            event.preventDefault();
            return;
          }

          const currentIdx = findCurrentPanelIndex();
          const currentPanel = panels[currentIdx];
          if (!currentPanel) return;

          const rect = currentPanel.getBoundingClientRect();
          const vh = window.innerHeight;
          const isTall = currentPanel.offsetHeight > vh + 16;

          if (direction > 0) {
            // Allow natural scroll inside tall panels until reaching bottom edge
            if (isTall && rect.bottom > vh + 12) return;
            if (currentIdx >= panels.length - 1) return;

            event.preventDefault();
            wheelLock = true;
            scrollToPanel(currentIdx + 1);
          } else {
            // Allow natural scroll up inside tall panels until reaching top edge
            if (isTall && rect.top < -12) return;
            if (currentIdx <= 0) return;

            event.preventDefault();
            wheelLock = true;
            scrollToPanel(currentIdx - 1);
          }
        };

        const onWheel = (e) => {
          if (Math.abs(e.deltaY) < 6 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

          clearTimeout(wheelCooldownTimer);
          wheelCooldownTimer = setTimeout(() => {
            wheelLock = false;
          }, 180);

          handleStep(e.deltaY > 0 ? 1 : -1, e);
        };

        const onKeyDown = (e) => {
          const tag = document.activeElement?.tagName;
          if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) {
            return;
          }

          if (e.key === 'ArrowDown' || e.key === 'PageDown' || (e.key === ' ' && !e.shiftKey && tag !== 'BUTTON' && tag !== 'A')) {
            handleStep(1, e);
          } else if (e.key === 'ArrowUp' || e.key === 'PageUp' || (e.key === ' ' && e.shiftKey && tag !== 'BUTTON' && tag !== 'A')) {
            handleStep(-1, e);
          }
        };

        window.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('keydown', onKeyDown);

        return () => {
          clearTimeout(wheelCooldownTimer);
          window.removeEventListener('wheel', onWheel);
          window.removeEventListener('keydown', onKeyDown);
        };
      });

      // Mobile / Touch: gentle proximity snap only (never fights tall panels)
      mm.add(`${MOTION.queries.touchOrMobile} and ${MOTION.queries.allowMotion}`, () => {
        const trigger = ScrollTrigger.create({
          start: 0,
          end: 'max',
          snap: {
            snapTo: (progress) => {
              const maxScroll = ScrollTrigger.maxScroll(window);
              if (maxScroll <= 0) return progress;
              const currentY = progress * maxScroll;
              const vh = window.innerHeight;

              // Disable snap if inside a tall panel
              for (const panel of panels) {
                const top = panel.offsetTop;
                const bottom = top + panel.offsetHeight;
                if (currentY >= top && currentY <= bottom && panel.offsetHeight > vh + 24) {
                  return progress;
                }
              }

              // Proximity check: only snap if within 22% of a panel's top edge
              let closestProgress = progress;
              let minDist = Infinity;
              for (const panel of panels) {
                const dist = Math.abs(currentY - panel.offsetTop);
                if (dist < minDist) {
                  minDist = dist;
                  closestProgress = Math.min(1, Math.max(0, panel.offsetTop / maxScroll));
                }
              }

              return minDist < vh * 0.22 ? closestProgress : progress;
            },
            duration: { min: 0.2, max: 0.45 },
            delay: 0.14,
            ease: 'power2.out',
          },
        });

        return () => trigger.kill();
      });
    },
    { scope: stageRef }
  );

  return { activeIndex, panelsMeta, isDarkHeader, scrollToPanel };
}
