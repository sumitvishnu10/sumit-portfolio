import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Download, X } from 'lucide-react';
import { ResumeViewerContext } from '../../context/uiContexts';
import { RESUME_PATH } from '../../config/links';
import {
  gsap,
  useGSAP,
  ScrollTrigger,
  MOTION,
  getLenisInstance,
  shouldReduceMotion,
} from '../../config/motion';
import { setMenuSnapPaused } from '../../config/heroSnap';

function shouldOpenPdfDirectly() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/Android|iPhone|iPad|iPod|Mobi/i.test(ua)) return true;
  if (window.matchMedia?.('(pointer: coarse)').matches && window.innerWidth < 768) return true;
  if (navigator.pdfViewerEnabled === false && !/HeadlessChrome/i.test(ua)) return true;
  return false;
}

export function ResumeViewerProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [fallbackOnly, setFallbackOnly] = useState(false);

  const overlayRef = useRef(null);
  const panelRef = useRef(null);
  const closeBtnRef = useRef(null);
  const triggerRef = useRef(null);
  const savedScrollYRef = useRef(0);
  const originRef = useRef({ x: 960, y: 32 });

  const openResume = useCallback((triggerEl = null, overrideScrollY = null) => {
    const resolvedTrigger =
      triggerEl || (typeof document !== 'undefined' ? document.activeElement : null);
    triggerRef.current = resolvedTrigger;

    if (shouldOpenPdfDirectly()) {
      window.open(RESUME_PATH, '_blank', 'noopener');
      return;
    }
    setFallbackOnly(false);

    const rect = resolvedTrigger?.getBoundingClientRect?.();
    if (rect && rect.width > 0) {
      originRef.current = {
        x: Math.round(rect.left + rect.width * 0.5),
        y: Math.round(rect.top + rect.height * 0.5),
      };
    } else if (typeof window !== 'undefined') {
      originRef.current = {
        x: Math.round(window.innerWidth * 0.5),
        y: 32,
      };
    }

    savedScrollYRef.current =
      typeof overrideScrollY === 'number'
        ? overrideScrollY
        : typeof window !== 'undefined'
          ? window.scrollY
          : 0;

    setMounted(true);
    setIsOpen(true);
  }, []);

  const closeResume = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Scroll & Lenis lock + exact scroll position restoration
  useEffect(() => {
    if (!isOpen) return undefined;
    const savedY = savedScrollYRef.current;
    setMenuSnapPaused(true);
    document.body.style.overflow = 'hidden';
    getLenisInstance()?.stop();

    return () => {
      document.body.style.overflow = '';
      getLenisInstance()?.start();
      window.scrollTo(0, savedY);
      getLenisInstance()?.scrollTo(savedY, { immediate: true });
      requestAnimationFrame(() => {
        setMenuSnapPaused(false);
        ScrollTrigger.update();
      });
    };
  }, [isOpen]);

  // Keyboard Escape + Focus Trap + Focus Return
  useEffect(() => {
    if (!mounted) return undefined;
    if (!isOpen) {
      const trigger = triggerRef.current;
      if (trigger && trigger.isConnected && typeof trigger.focus === 'function') {
        requestAnimationFrame(() => trigger.focus());
      }
      return undefined;
    }

    const rafFocus = requestAnimationFrame(() => {
      closeBtnRef.current?.focus();
    });

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeResume();
        return;
      }
      if (e.key !== 'Tab' || !overlayRef.current) return;

      const focusables = Array.from(
        overlayRef.current.querySelectorAll(
          'a[href], button:not([disabled]), iframe, [tabindex]:not([tabindex="-1"])'
        )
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
  }, [isOpen, mounted, closeResume]);

  // Curved clip-path overlay reveal & content entrance
  useGSAP(
    () => {
      if (!mounted || !overlayRef.current) return;
      const reduced = shouldReduceMotion();
      const overlay = overlayRef.current;
      const panel = panelRef.current;
      const { x, y } = originRef.current;

      if (isOpen) {
        if (reduced) {
          gsap.fromTo(
            overlay,
            { opacity: 0, clipPath: 'none' },
            { opacity: 1, duration: 0.2, ease: 'power2.out' }
          );
          if (panel) gsap.set(panel, { opacity: 1, y: 0 });
          return;
        }

        const tl = gsap.timeline();
        tl.fromTo(
          overlay,
          { clipPath: `circle(0% at ${x}px ${y}px)`, opacity: 1 },
          {
            clipPath: `circle(160% at ${x}px ${y}px)`,
            duration: 0.6,
            ease: MOTION.ease.wipe,
            clearProps: 'clipPath',
          },
          0
        );
        if (panel) {
          tl.fromTo(
            panel,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.3, ease: MOTION.ease.out },
            0.3
          );
        }
      } else {
        if (reduced) {
          gsap.to(overlay, {
            opacity: 0,
            duration: 0.2,
            ease: 'power2.in',
            onComplete: () => setMounted(false),
          });
          return;
        }

        const tl = gsap.timeline({ onComplete: () => setMounted(false) });
        if (panel) {
          tl.to(panel, { opacity: 0, y: 12, duration: 0.18, ease: 'power2.in' }, 0);
        }
        tl.to(
          overlay,
          {
            clipPath: `circle(0% at ${x}px ${y}px)`,
            duration: 0.45,
            ease: MOTION.ease.wipe,
          },
          0.08
        );
      }
    },
    { dependencies: [isOpen, mounted] }
  );

  const handleBackdropClick = (e) => {
    if (e.target === overlayRef.current || e.target.classList.contains('resume-modal-body')) {
      closeResume();
    }
  };

  return (
    <ResumeViewerContext.Provider value={{ isOpen, openResume, closeResume }}>
      {children}
      {mounted && (
        <div
          ref={overlayRef}
          className="resume-modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="Resume"
          onClick={handleBackdropClick}
        >
          <div className="resume-modal-bar">
            <h2 className="resume-modal-title">Resume - Sumit Vishnu M</h2>
            <div className="resume-modal-actions">
              <a
                href={RESUME_PATH}
                download="Sumit_Vishnu_M_Resume.pdf"
                className="resume-modal-download"
              >
                <Download size={14} aria-hidden="true" />
                <span>Download</span>
              </a>
              <a
                href={RESUME_PATH}
                target="_blank"
                rel="noopener noreferrer"
                className="resume-modal-open"
              >
                <span>Open in new tab</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </a>
              <button
                ref={closeBtnRef}
                type="button"
                className="resume-modal-close"
                onClick={closeResume}
                aria-label="Close resume viewer"
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div ref={panelRef} className="resume-modal-body">
            {!fallbackOnly ? (
              <div className="resume-modal-sheet">
                <iframe
                  src={`${RESUME_PATH}#toolbar=0&navpanes=0&view=FitH`}
                  title="Sumit Vishnu M - Resume"
                  className="resume-modal-iframe"
                />
              </div>
            ) : (
              <div className="resume-modal-fallback">
                <p>Inline PDF preview is unavailable on this browser.</p>
                <div className="resume-modal-fallback-actions">
                  <a
                    href={RESUME_PATH}
                    download="Sumit_Vishnu_M_Resume.pdf"
                    className="resume-modal-download"
                  >
                    <Download size={14} aria-hidden="true" />
                    <span>Download</span>
                  </a>
                  <a
                    href={RESUME_PATH}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="resume-modal-open"
                  >
                    <span>Open in new tab</span>
                    <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </ResumeViewerContext.Provider>
  );
}
