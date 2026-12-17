import { useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import MagneticButton from '../components/ui/MagneticButton';
import { gsap, useGSAP, SplitText, MOTION } from '../config/motion';

export default function NotFound() {
  const navigate = useNavigate();
  const pageRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Page Not Found | Sumit Vishnu';
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const split = new SplitText('.notfound-heading', { type: 'words' });

        gsap
          .timeline()
          .from('.notfound-code', {
            opacity: 0,
            y: -18,
            duration: MOTION.duration.base,
            ease: MOTION.ease.out,
            clearProps: 'transform,opacity',
          })
          .from(
            split.words,
            {
              opacity: 0,
              y: 18,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.words,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.35'
          )
          .from(
            '.notfound-elem',
            {
              opacity: 0,
              y: 14,
              duration: MOTION.duration.fast,
              stagger: MOTION.stagger.items,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.3'
          );

        return () => split.revert();
      });
    },
    { scope: pageRef }
  );

  return (
    <div
      ref={pageRef}
      style={{
        backgroundColor: 'var(--color-bg)',
        color: 'var(--color-text)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />

      <main
        id="main-content"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: 'clamp(7rem, 16vh, 10rem) 4vw 5rem',
          gap: '1.5rem',
        }}
      >
        <p
          className="notfound-code"
          style={{
            fontFamily: 'var(--font-secondary)',
            fontSize: 'clamp(4rem, 12vw, 8rem)',
            fontStyle: 'italic',
            lineHeight: 0.9,
            color: 'var(--color-secondary)',
          }}
        >
          404
        </p>
        <h1
          className="notfound-heading"
          style={{
            fontFamily: 'var(--font-secondary)',
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            color: 'var(--color-primary)',
          }}
        >
          You&apos;ve wandered off the trail.
        </h1>
        <p
          className="notfound-elem"
          style={{
            maxWidth: '520px',
            fontSize: '1.05rem',
            lineHeight: 1.7,
            color: 'var(--color-text)',
            opacity: 0.8,
          }}
        >
          The page you&apos;re looking for doesn&apos;t exist or may have moved. Head back to the
          main journey or explore my featured work.
        </p>

        <div
          className="notfound-elem"
          style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', marginTop: '0.75rem' }}
        >
          <MagneticButton
            onClick={() => navigate('/')}
            style={{
              backgroundColor: 'var(--color-primary)',
              color: 'var(--color-cloud)',
            }}
          >
            Return Home
          </MagneticButton>
          <Link
            to="/"
            state={{ scrollTo: 'projects' }}
            className="clickable interactive-link"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              padding: '14px 28px',
              borderRadius: '50px',
              border: '1px solid var(--color-primary)',
              color: 'var(--color-primary)',
              fontSize: '0.85rem',
              textTransform: 'uppercase',
              letterSpacing: '1px',
              fontWeight: 600,
            }}
          >
            Explore Projects
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
