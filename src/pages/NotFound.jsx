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
        const split = new SplitText('.notfound-heading', { type: 'lines,words', mask: 'lines' });

        gsap
          .timeline()
          .from('.notfound-code', {
            opacity: 0,
            y: -16,
            duration: MOTION.duration.base,
            ease: MOTION.ease.out,
            clearProps: 'transform,opacity',
          })
          .from(
            split.words,
            {
              yPercent: 110,
              opacity: 0,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.words,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.3'
          )
          .from(
            '.notfound-elem',
            {
              opacity: 0,
              y: 16,
              duration: MOTION.duration.fast,
              stagger: MOTION.stagger.items,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.25'
          );

        return () => split.revert();
      });
    },
    { scope: pageRef }
  );

  return (
    <div ref={pageRef} style={{ minHeight: '100svh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-bg)' }}>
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
          padding: 'calc(var(--nav-height) + 3rem) var(--gutter) 4rem',
          gap: '1.25rem',
        }}
      >
        <p
          className="notfound-code"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-num)',
            fontStyle: 'italic',
            lineHeight: 0.9,
            color: 'var(--color-secondary)',
          }}
        >
          404
        </p>
        <h1 className="notfound-heading panel-heading">You&apos;ve wandered off the trail.</h1>
        <p className="notfound-elem" style={{ maxWidth: '500px', opacity: 0.8 }}>
          The page you&apos;re looking for doesn&apos;t exist or may have moved.
        </p>
        <div className="notfound-elem" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <MagneticButton
            onClick={() => navigate('/')}
            style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-cloud)' }}
          >
            Return Home
          </MagneticButton>
          <Link
            to="/"
            state={{ scrollTo: 'projects' }}
            className="btn-pill clickable"
            style={{ border: '1px solid var(--color-primary)', color: 'var(--color-primary)' }}
          >
            Explore Projects
          </Link>
        </div>
      </main>

      <Footer />
    </div>
  );
}
