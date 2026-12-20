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

export default function Navbar({ onNavigateSection, activeSectionId, isDark = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerMounted, setDrawerMounted] = useState(false);
  const headerRef = useRef(null);
  const drawerRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useGSAP(
    () => {
      if (!drawerMounted || !drawerRef.current) return;
      const reduced = window.matchMedia(MOTION.queries.reducedMotion).matches;

      if (menuOpen) {
        if (reduced) {
          gsap.set(drawerRef.current, { opacity: 1, y: 0 });
          return;
        }
        gsap.fromTo(
          drawerRef.current,
          { opacity: 0, y: -10 },
          { opacity: 1, y: 0, duration: MOTION.duration.fast, ease: MOTION.ease.out }
        );
      } else {
        if (reduced) {
          setDrawerMounted(false);
          return;
        }
        gsap.to(drawerRef.current, {
          opacity: 0,
          y: -8,
          duration: 0.2,
          ease: 'power2.in',
          onComplete: () => setDrawerMounted(false),
        });
      }
    },
    { scope: headerRef, dependencies: [menuOpen, drawerMounted] }
  );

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

  const toggleMenu = () => {
    if (menuOpen) {
      setMenuOpen(false);
    } else {
      setDrawerMounted(true);
      setMenuOpen(true);
    }
  };

  const handleNavClick = (e, id) => {
    e.preventDefault();
    setMenuOpen(false);

    if (location.pathname === '/' && onNavigateSection) {
      onNavigateSection(id);
    } else if (location.pathname === '/') {
      document.getElementById(id)?.scrollIntoView();
    } else {
      navigate('/', { state: { scrollTo: id } });
    }
  };

  const handleBrandClick = (e) => {
    setMenuOpen(false);
    if (location.pathname === '/' && onNavigateSection) {
      e.preventDefault();
      onNavigateSection(0);
    }
  };

  const handleResumeClick = () => {
    setMenuOpen(false);
    window.open(SOCIAL_LINKS.resume, '_blank', 'noopener,noreferrer');
  };

  return (
    <header ref={headerRef} className={`site-header ${isDark ? 'site-header--dark' : ''}`}>
      <nav className="site-nav" aria-label="Primary navigation">
        <Link to="/" onClick={handleBrandClick} className="nav-brand clickable">
          Sumit.
        </Link>

        <div className="site-nav-links">
          {NAV_ITEMS.map((item) => {
            const isActive = activeSectionId === item.id || (item.id === 'projects' && activeSectionId?.startsWith('project-'));
            return (
              <a
                key={item.id}
                href={`/#${item.id}`}
                onClick={(e) => handleNavClick(e, item.id)}
                className={`nav-link clickable ${isActive ? 'is-active' : ''}`}
              >
                {item.label}
              </a>
            );
          })}
          <MagneticButton
            onClick={handleResumeClick}
            aria-label="Open Sumit's Resume in a new tab"
            style={{
              backgroundColor: 'transparent',
              border: `1px solid ${isDark ? 'var(--color-warm-sunlight)' : 'var(--color-primary)'}`,
              color: isDark ? 'var(--color-warm-sunlight)' : 'var(--color-primary)',
              padding: '8px 20px',
              fontSize: 'var(--text-xs)',
              minHeight: '40px',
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

      <div className="nav-progress-track" aria-hidden="true">
        <div className="nav-progress-bar" />
      </div>

      {drawerMounted && (
        <div ref={drawerRef} id="mobile-nav-drawer" className="nav-mobile-drawer" role="region" aria-label="Mobile menu">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`/#${item.id}`}
              onClick={(e) => handleNavClick(e, item.id)}
              className="nav-mobile-link clickable"
            >
              {item.label}
            </a>
          ))}
          <div style={{ paddingTop: '0.85rem' }}>
            <MagneticButton
              onClick={handleResumeClick}
              style={{
                width: '100%',
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-cloud)',
                padding: '12px 20px',
                minHeight: '44px',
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
