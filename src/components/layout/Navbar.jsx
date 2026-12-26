import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { SOCIAL_LINKS, RESUME_PATH } from '../../config/links';
import { PROFILE } from '../../data/profile';
import { gsap, useGSAP, ScrollTrigger, SplitText, MOTION, scrollToTarget, getLenisInstance, shouldReduceMotion } from '../../config/motion';
import {
  goToPanel,
  subscribeHeaderHeroDark,
  subscribeHeroActive,
  subscribeHeroSnap,
  subscribeActivePanelId,
  subscribeEngineState,
  setMenuSnapPaused,
} from '../../config/heroSnap';
import { useMagnetic } from '../../hooks/useMagnetic';
import { useHeaderScroll } from '../../hooks/scroll/useHeaderScroll';
import { useRouteTransition, useResumeViewer } from '../../context/uiContexts';
import RollingText from '../ui/RollingText';

const OVERLAY_LINKS = [
  { label: 'Home', id: 'home', previewTitle: 'SUMIT VISHNU', previewTag: PROFILE.headline, tone: '#0E0F0C' },
  { label: 'About', id: 'about', previewTitle: 'About & Education', previewTag: 'B.E. CSE 2024 – 2028 · Velammal', tone: '#1C2219' },
  { label: 'Projects', id: 'projects', previewTitle: 'Featured Work', previewTag: '5 Featured Builds · GitHub', tone: '#263B2B' },
  { label: 'Experience', id: 'experience', previewTitle: 'Client & Intern Work', previewTag: 'Freelance & Inspire Softech', tone: '#151814' },
  { label: 'Contact', id: 'contact', previewTitle: 'Start a Build', previewTag: PROFILE.badge, tone: '#0E0F0C' },
];

function isIgnoredHeaderProbeNode(el) {
  if (!el || el.nodeType !== 1) return true;
  return Boolean(
    el.closest(
      '.fixed-header, .menu-overlay, .site-bg-layer, .scroll-progress-track, .ambient-grain-overlay, .back-to-top-btn'
    )
  );
}

function measureHeaderProbeX(monogramEl) {
  const rect = monogramEl?.getBoundingClientRect?.();
  return rect && rect.width > 0
    ? Math.max(24, Math.min(window.innerWidth - 24, Math.round(rect.left + rect.width * 0.5)))
    : 64;
}

function computeHeaderSurfaceDark(heroDark, probeX = 64) {
  if (typeof document === 'undefined') return false;

  const probeY = 36;

  if (typeof document.elementsFromPoint === 'function') {
    const stack = document.elementsFromPoint(probeX, probeY);
    for (let i = 0; i < stack.length; i += 1) {
      const el = stack[i];
      if (isIgnoredHeaderProbeNode(el)) continue;

      const certsEl = el.closest('#certifications, .sc-certs-band');
      if (certsEl) return true;

      const skillsBand = el.closest('.sc-skills-band');
      if (skillsBand) return false;

      const panel = el.closest('[data-panel]');
      if (panel) {
        if (panel.id === 'home') return heroDark;
        if (panel.id === 'about') {
          const aboutSt = ScrollTrigger.getById('about-statement-pin');
          return !aboutSt || aboutSt.progress < 0.79;
        }
        return panel.dataset.theme === 'dark';
      }
    }
  }

  return document.documentElement.dataset.theme === 'dark';
}

export default function Navbar({ preloaderDone = true }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [overlayMounted, setOverlayMounted] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [heroDark, setHeroDark] = useState(false);
  const [surfaceDark, setSurfaceDark] = useState(false);
  const [hoveredMenuIdx, setHoveredMenuIdx] = useState(null);
  const [activePanel, setActivePanel] = useState('home');

  const rootRef = useRef(null);
  const headerRef = useRef(null);
  const monogramRef = useRef(null);
  const overlayRef = useRef(null);
  const menuBtnRef = useRef(null);
  const hasPlayedIntroRef = useRef(false);
  const savedScrollYRef = useRef(0);
  const skipRestoreScrollRef = useRef(false);
  const location = useLocation();
  const { navigateWithTransition } = useRouteTransition();
  const { openResume } = useResumeViewer();

  useEffect(() => subscribeHeaderHeroDark(setHeroDark), []);
  useEffect(() => subscribeActivePanelId(setActivePanel), []);
  useEffect(() => {
    let rafId = 0;
    let cachedProbeX = measureHeaderProbeX(monogramRef.current);

    const syncHeaderState = () => {
      rafId = 0;
      const isPast = window.scrollY > MOTION.distances.headerHideThreshold;
      setScrolled((prev) => (prev === isPast ? prev : isPast));
      const nextDark = computeHeaderSurfaceDark(heroDark, cachedProbeX);
      setSurfaceDark((prev) => (prev === nextDark ? prev : nextDark));
    };
    const scheduleSync = () => {
      if (!rafId) rafId = requestAnimationFrame(syncHeaderState);
    };
    const onResize = () => {
      cachedProbeX = measureHeaderProbeX(monogramRef.current);
      scheduleSync();
    };

    syncHeaderState();
    ScrollTrigger.addEventListener('refresh', scheduleSync);
    const unsubActive = subscribeHeroActive(scheduleSync);
    const unsubSnap = subscribeHeroSnap(scheduleSync);
    const unsubEngine = subscribeEngineState(scheduleSync);
    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ScrollTrigger.removeEventListener('refresh', scheduleSync);
      unsubActive();
      unsubSnap();
      unsubEngine();
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', onResize);
    };
  }, [heroDark, activePanel, location.pathname]);

  useMagnetic(rootRef, '[data-magnetic]', [overlayMounted]);

  useHeaderScroll({
    rootRef,
    headerRef,
    hasPlayedIntroRef,
    preloaderDone,
    menuOpen,
    onScrolledChange: (isPast) => setScrolled((prev) => (prev === isPast ? prev : isPast)),
  });

  // Pause snapping & Lenis cleanly while menu overlay is open; restore scroll position on close
  useEffect(() => {
    if (!menuOpen) return undefined;
    const savedY = savedScrollYRef.current;
    setMenuSnapPaused(true);
    document.body.style.overflow = 'hidden';
    getLenisInstance()?.stop();
    return () => {
      if (!document.querySelector('.resume-modal-overlay')) {
        document.body.style.overflow = '';
        getLenisInstance()?.start();
      }
      if (!skipRestoreScrollRef.current) {
        window.scrollTo(0, savedY);
        getLenisInstance()?.scrollTo(savedY, { immediate: true });
      }
      skipRestoreScrollRef.current = false;
      requestAnimationFrame(() => {
        if (!document.querySelector('.resume-modal-overlay')) {
          setMenuSnapPaused(false);
        }
        ScrollTrigger.update();
      });
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!overlayMounted) return undefined;
    if (!menuOpen) {
      const btn = menuBtnRef.current;
      if (btn && btn.isConnected && !document.querySelector('.resume-modal-overlay')) {
        requestAnimationFrame(() => btn.focus());
      }
      return undefined;
    }

    const closeBtn = overlayRef.current?.querySelector('.menu-overlay-close');
    const rafFocus = requestAnimationFrame(() => closeBtn?.focus());

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !overlayRef.current) return;
      const focusables = Array.from(
        overlayRef.current.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      cancelAnimationFrame(rafFocus);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen, overlayMounted]);

  // GSAP circle clip-path wipe from Menu button + masked menu link lines + page content scale 0.96
  useGSAP(
    () => {
      if (!overlayMounted || !overlayRef.current) return;
      const reduced = shouldReduceMotion();
      const bgWrap = document.getElementById('app-shell-content');
      const btnRect = menuBtnRef.current?.getBoundingClientRect();
      const originX = btnRect ? Math.round(btnRect.left + btnRect.width / 2) : window.innerWidth - 60;
      const originY = btnRect ? Math.round(btnRect.top + btnRect.height / 2) : 32;

      if (menuOpen) {
        if (reduced) {
          gsap.set(overlayRef.current, { clipPath: 'circle(150% at 50% 50%)', opacity: 1 });
          return;
        }

        const linkLabels = overlayRef.current.querySelectorAll('.menu-overlay-label');
        const splitLinks = new SplitText(linkLabels, { type: 'lines', mask: 'lines' });

        const tl = gsap.timeline();
        if (bgWrap) {
          tl.to(
            bgWrap,
            {
              scale: 0.96,
              opacity: 0.5,
              duration: 0.75,
              ease: MOTION.ease.out,
              transformOrigin: 'center top',
            },
            0
          );
        }
        tl.fromTo(
          overlayRef.current,
          { clipPath: `circle(0% at ${originX}px ${originY}px)`, opacity: 1 },
          {
            clipPath: `circle(150% at ${originX}px ${originY}px)`,
            duration: MOTION.duration.wipe,
            ease: MOTION.ease.wipe,
          },
          0
        )
          .from(
            splitLinks.lines,
            {
              yPercent: 110,
              duration: 0.75,
              stagger: MOTION.stagger.lines,
              ease: MOTION.ease.expo,
              clearProps: 'transform',
            },
            '-=0.45'
          )
          .from(
            overlayRef.current.querySelectorAll('.overlay-meta-stagger'),
            {
              opacity: 0,
              y: 24,
              duration: 0.6,
              stagger: 0.07,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.45'
          );

        return () => splitLinks.revert();
      } else {
        setHoveredMenuIdx(null);
        if (bgWrap) {
          gsap.to(bgWrap, {
            scale: 1,
            opacity: 1,
            duration: reduced ? 0 : MOTION.duration.menuClose,
            ease: MOTION.ease.out,
            clearProps: 'transform,opacity',
          });
        }
        if (reduced) {
          setOverlayMounted(false);
          return;
        }
        gsap.to(overlayRef.current, {
          clipPath: `circle(0% at ${originX}px ${originY}px)`,
          duration: MOTION.duration.menuClose,
          ease: MOTION.ease.wipe,
          onComplete: () => setOverlayMounted(false),
        });
      }
      return undefined;
    },
    { scope: rootRef, dependencies: [menuOpen, overlayMounted] }
  );

  const openMenu = () => {
    savedScrollYRef.current = window.scrollY;
    skipRestoreScrollRef.current = false;
    setOverlayMounted(true);
    setMenuOpen(true);
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const handleLinkClick = (e, id) => {
    e.preventDefault();
    skipRestoreScrollRef.current = true;
    closeMenu();

    if (location.pathname === '/') {
      setTimeout(() => {
        if (!goToPanel(id, 0)) scrollToTarget(id, 0);
      }, 140);
    } else {
      navigateWithTransition('/', { state: { scrollTo: id } });
    }
  };

  const handleBrandClick = (e) => {
    e.preventDefault();
    skipRestoreScrollRef.current = true;
    closeMenu();
    if (location.pathname === '/') {
      if (!goToPanel('home', 0)) scrollToTarget(0);
    } else {
      navigateWithTransition('/');
    }
  };

  const activePreview =
    hoveredMenuIdx !== null ? OVERLAY_LINKS[hoveredMenuIdx] : OVERLAY_LINKS[0];

  return (
    <div ref={rootRef}>
      <header
        ref={headerRef}
        className={`fixed-header ${scrolled ? 'is-scrolled' : ''} ${surfaceDark ? 'is-hero-dark' : ''}`}
      >
        <nav className="fixed-nav" aria-label="Primary navigation">
          <a
            ref={monogramRef}
            href="/"
            onClick={handleBrandClick}
            className="header-monogram header-stagger"
            aria-label="Sumit Vishnu Home"
            data-magnetic
          >
            Sumit.
          </a>

          <div className="header-actions">
            <a
              href={RESUME_PATH}
              className="header-resume-btn header-stagger"
              data-cursor="view"
              data-magnetic
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                openResume(e.currentTarget);
              }}
            >
              <RollingText>Resume</RollingText>
              <ArrowUpRight size={14} className="btn-arrow-icon" aria-hidden="true" />
            </a>
            <button
              ref={menuBtnRef}
              type="button"
              className="header-menu-btn header-stagger"
              aria-expanded={menuOpen}
              aria-controls="fullscreen-menu-overlay"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => (menuOpen ? closeMenu() : openMenu())}
              data-magnetic
            >
              <span className="menu-btn-roll" aria-hidden="true">
                <span className={`menu-btn-roll-track ${menuOpen ? 'is-open' : ''}`}>
                  <span>Menu</span>
                  <span>Close</span>
                </span>
              </span>
              <span className="sr-only">{menuOpen ? 'Close' : 'Menu'}</span>
              {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
            </button>
          </div>
        </nav>
      </header>

      {overlayMounted && (
        <div
          ref={overlayRef}
          id="fullscreen-menu-overlay"
          className="menu-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <div className="menu-overlay-top">
            <span className="header-monogram" style={{ color: 'var(--color-accent)' }}>
              Sumit.
            </span>
            <button
              type="button"
              onClick={closeMenu}
              className="menu-overlay-close"
              aria-label="Close navigation menu"
              data-magnetic
            >
              <RollingText>Close</RollingText>
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          <div className="menu-overlay-body">
            <ul className="menu-overlay-links">
              {OVERLAY_LINKS.map((item, idx) => {
                const isDimmed = hoveredMenuIdx !== null && hoveredMenuIdx !== idx;
                const mappedActive =
                  activePanel === 'about-story'
                    ? 'about'
                    : activePanel === 'split-titles' || activePanel === 'opensource'
                      ? 'projects'
                      : activePanel === 'skills' || activePanel === 'certifications' || activePanel === 'celebrate'
                        ? 'experience'
                        : activePanel;
                const isActive = location.pathname === '/' && mappedActive === item.id;
                return (
                  <li key={item.id}>
                    <a
                      href={`/#${item.id}`}
                      onClick={(e) => handleLinkClick(e, item.id)}
                      onMouseEnter={() => setHoveredMenuIdx(idx)}
                      onMouseLeave={() => setHoveredMenuIdx(null)}
                      onFocus={() => setHoveredMenuIdx(idx)}
                      onBlur={() => setHoveredMenuIdx(null)}
                      aria-current={isActive ? 'location' : undefined}
                      className={`menu-overlay-link ${isActive ? 'is-active' : ''} ${isDimmed ? 'is-dimmed' : ''}`}
                    >
                      <span className="menu-overlay-num">0{idx + 1}</span>
                      <span className="menu-overlay-label">{item.label}</span>
                    </a>
                  </li>
                );
              })}
            </ul>

            <aside className="menu-overlay-meta">
              <div
                className="menu-preview-swatch overlay-meta-stagger"
                style={{ backgroundColor: activePreview.tone }}
                aria-hidden="true"
              >
                <span className="menu-preview-tag">{activePreview.previewTag}</span>
                <span className="menu-preview-title">{activePreview.previewTitle}</span>
              </div>

              <div className="overlay-meta-stagger">
                <p className="menu-meta-label">Location &amp; Focus</p>
                <p className="menu-meta-tagline">{PROFILE.headline} · {PROFILE.location}</p>
              </div>

              <div className="overlay-meta-stagger">
                <p className="menu-meta-label">Direct Contact</p>
                <a href={SOCIAL_LINKS.emailWithSubject} className="menu-meta-link">
                  <RollingText>{PROFILE.contact.email}</RollingText>
                </a>
                <a href={PROFILE.contact.phoneHref} className="menu-meta-sublink" style={{ display: 'block', marginTop: '0.25rem' }}>
                  <RollingText>{PROFILE.contact.phone}</RollingText>
                </a>
                <a
                  href="/#contact"
                  onClick={(e) => handleLinkClick(e, 'contact')}
                  className="menu-meta-sublink"
                >
                  <RollingText>Open Contact Form →</RollingText>
                </a>
              </div>

              <div className="overlay-meta-stagger">
                <p className="menu-meta-label">Socials &amp; Resume</p>
                <div className="menu-meta-socials">
                  <a href={SOCIAL_LINKS.github} target="_blank" rel="noopener noreferrer" data-magnetic>
                    <RollingText>GitHub ↗</RollingText>
                  </a>
                  <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" data-magnetic>
                    <RollingText>LinkedIn ↗</RollingText>
                  </a>
                  <a
                    href={SOCIAL_LINKS.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Sumit Vishnu on Instagram (opens in a new tab)"
                    data-magnetic
                  >
                    <RollingText>Instagram ↗</RollingText>
                  </a>
                  <a
                    href={RESUME_PATH}
                    data-cursor="view"
                    data-magnetic
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                      e.preventDefault();
                      const y = savedScrollYRef.current;
                      closeMenu();
                      openResume(menuBtnRef.current, y);
                    }}
                  >
                    <RollingText>Resume ↗</RollingText>
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </div>
      )}
    </div>
  );
}
