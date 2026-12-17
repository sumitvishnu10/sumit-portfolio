import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import MagneticButton from '../ui/MagneticButton';
import { SOCIAL_LINKS } from '../../config/links';
import { gsap, useGSAP, MOTION } from '../../config/motion';

const NAV_ITEMS = [
  { label: 'About', id: 'about' },
  { label: 'Skills', id: 'skills' },
  { label: 'Projects', id: 'projects' },
  { label: 'Experience', id: 'experience' },
  { label: 'Contact', id: 'contact' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerMounted, setDrawerMounted] = useState(false);
  const headerRef = useRef(null);
  const navRef = useRef(null);
  const drawerRef = useRef(null);
  const menuOpenRef = useRef(false);
  const hasAnimatedNavRef = useRef(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    menuOpenRef.current = menuOpen;
  }, [menuOpen]);

  // Initial subtle navbar reveal + scroll-direction show/hide
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const navEl = navRef.current;
        if (!navEl) return;

        if (!hasAnimatedNavRef.current) {
          hasAnimatedNavRef.current = true;
          gsap.from(navEl, {
            y: -16,
            opacity: 0,
            duration: MOTION.duration.base,
            ease: MOTION.ease.out,
            clearProps: 'transform,opacity',
          });
        }

        let isHidden = false;
        let lastScrollY = window.scrollY;

        const showNav = () => {
          if (!isHidden) return;
          isHidden = false;
          gsap.to(navEl, {
            yPercent: 0,
            opacity: 1,
            duration: MOTION.duration.fast,
            ease: MOTION.ease.out,
            overwrite: 'auto',
            clearProps: 'transform,pointerEvents',
          });
        };

        const hideNav = () => {
          if (isHidden || menuOpenRef.current) return;
          if (headerRef.current?.contains(document.activeElement)) return;
          isHidden = true;
          gsap.to(navEl, {
            yPercent: -140,
            opacity: 0,
            duration: MOTION.duration.fast,
            ease: 'power2.in',
            overwrite: 'auto',
            pointerEvents: 'none',
          });
        };

        const onScroll = () => {
          const currentY = window.scrollY;
          const delta = currentY - lastScrollY;
          lastScrollY = currentY;

          if (currentY < 120 || delta < -4) {
            showNav();
          } else if (delta > 6 && currentY > 160) {
            hideNav();
          }
        };

        const headerEl = headerRef.current;
        window.addEventListener('scroll', onScroll, { passive: true });
        headerEl?.addEventListener('focusin', showNav);

        return () => {
          window.removeEventListener('scroll', onScroll);
          headerEl?.removeEventListener('focusin', showNav);
        };
      });

      mm.add(`${MOTION.queries.finePointer} and ${MOTION.queries.allowMotion}`, () => {
        const links = headerRef.current?.querySelectorAll('.nav-link') || [];
        const cleanups = [];
        links.forEach((link) => {
          const onEnter = () => gsap.to(link, { y: -1.5, duration: 0.2, ease: MOTION.ease.out });
          const onLeave = () => gsap.to(link, { y: 0, duration: 0.25, ease: MOTION.ease.out });
          link.addEventListener('mouseenter', onEnter);
          link.addEventListener('mouseleave', onLeave);
          cleanups.push(() => {
            link.removeEventListener('mouseenter', onEnter);
            link.removeEventListener('mouseleave', onLeave);
          });
        });
        return () => cleanups.forEach((fn) => fn());
      });
    },
    { scope: headerRef }
  );

  // Smooth GSAP open/close animation for mobile drawer
  useGSAP(
    () => {
      if (!drawerMounted || !drawerRef.current) return;
      const reduced = window.matchMedia(MOTION.queries.reducedMotion).matches;

      if (menuOpen) {
        gsap.set('.site-nav', { yPercent: 0, opacity: 1, clearProps: 'pointerEvents' });
        if (reduced) {
          gsap.set(drawerRef.current, { opacity: 1, y: 0 });
          return;
        }
        const tl = gsap.timeline();
        tl.fromTo(
          drawerRef.current,
          { opacity: 0, y: -12, scale: 0.98 },
          { opacity: 1, y: 0, scale: 1, duration: MOTION.duration.fast, ease: MOTION.ease.out }
        ).fromTo(
          drawerRef.current.querySelectorAll('.nav-mobile-item'),
          { opacity: 0, x: -10 },
          {
            opacity: 1,
            x: 0,
            duration: 0.25,
            stagger: 0.04,
            ease: MOTION.ease.gentle,
            clearProps: 'transform,opacity',
          },
          '-=0.18'
        );
      } else {
        if (reduced) {
          setDrawerMounted(false);
          return;
        }
        gsap.to(drawerRef.current, {
          opacity: 0,
          y: -8,
          scale: 0.98,
          duration: 0.22,
          ease: 'power2.in',
          onComplete: () => setDrawerMounted(false),
        });
      }
    },
    { scope: headerRef, dependencies: [menuOpen, drawerMounted] }
  );

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const toggleMenu = () => {
    if (menuOpen) {
      setMenuOpen(false);
    } else {
      setDrawerMounted(true);
      setMenuOpen(true);
    }
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth > 900) {
        setMenuOpen(false);
        setDrawerMounted(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  const handleSectionClick = (e, id) => {
    e.preventDefault();
    closeMenu();

    const scrollToTarget = () => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    };

    if (location.pathname === '/') {
      scrollToTarget();
    } else {
      navigate('/', { state: { scrollTo: id } });
    }
  };

  const handleResumeClick = () => {
    closeMenu();
    window.open(SOCIAL_LINKS.resume, '_blank', 'noopener,noreferrer');
  };

  return (
    <header ref={headerRef} className="site-nav-wrapper">
      <nav ref={navRef} className="site-nav" aria-label="Primary navigation">
        <Link
          to="/"
          onClick={() => {
            closeMenu();
            if (location.pathname === '/') {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="clickable"
          style={{
            fontFamily: 'var(--font-secondary)',
            fontSize: '1.25rem',
            fontWeight: 600,
            letterSpacing: '1px',
            color: 'var(--color-primary)',
            flexShrink: 0,
          }}
        >
          Sumit.
        </Link>

        <div className="site-nav-links">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`/#${item.id}`}
              onClick={(e) => handleSectionClick(e, item.id)}
              className="nav-link clickable"
            >
              {item.label}
            </a>
          ))}
          <MagneticButton
            onClick={handleResumeClick}
            aria-label="Open Sumit's Resume in a new tab"
            style={{
              backgroundColor: 'transparent',
              border: '1px solid var(--color-primary)',
              color: 'var(--color-primary)',
              padding: '8px 20px',
              fontSize: '0.8rem',
            }}
          >
            Resume
          </MagneticButton>
        </div>

        <button
          type="button"
          className="nav-mobile-toggle clickable"
          aria-expanded={menuOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          onClick={toggleMenu}
        >
          {menuOpen ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
      </nav>

      {drawerMounted && (
        <div
          ref={drawerRef}
          id="mobile-nav-drawer"
          className="nav-mobile-drawer"
          role="region"
          aria-label="Mobile menu"
        >
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`/#${item.id}`}
              onClick={(e) => handleSectionClick(e, item.id)}
              className="nav-mobile-link nav-mobile-item clickable"
            >
              {item.label}
            </a>
          ))}
          <div className="nav-mobile-item" style={{ paddingTop: '0.75rem' }}>
            <MagneticButton
              onClick={handleResumeClick}
              style={{
                width: '100%',
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-cloud)',
                padding: '12px 20px',
                fontSize: '0.85rem',
              }}
            >
              Resume
            </MagneticButton>
          </div>
        </div>
      )}
    </header>
  );
}
