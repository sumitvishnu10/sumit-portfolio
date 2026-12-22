import { useEffect, useRef } from 'react';
import Footer from '../components/layout/Footer';
import TransitionLink from '../components/ui/TransitionLink';
import RollingText from '../components/ui/RollingText';
import { useRouteTransition } from '../context/uiContexts';
import { gsap, useGSAP, MOTION } from '../config/motion';
import { useSplitText } from '../hooks/useSplitText';
import { useMagnetic } from '../hooks/useMagnetic';

export default function NotFound() {
  const { navigateWithTransition } = useRouteTransition();
  const pageRef = useRef(null);

  useSplitText(pageRef, '.notfound-heading', { scroll: false, delay: 0.1 });
  useMagnetic(pageRef, '[data-magnetic]');

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'Page Not Found | Sumit Vishnu';
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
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
      });
    },
    { scope: pageRef }
  );

  return (
    <div ref={pageRef} style={{ minHeight: '100svh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-bg)' }}>
      <main
        id="main-content"
        className="section-container"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          paddingTop: '7rem',
          paddingBottom: '4rem',
          gap: '1.25rem',
        }}
      >
        <p
          className="notfound-code"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(4.5rem, 11vw, 9.5rem)',
            fontStyle: 'italic',
            lineHeight: 0.9,
            color: 'var(--color-secondary)',
          }}
        >
          404
        </p>
        <h1 className="notfound-heading detail-title">You&apos;ve wandered off the trail.</h1>
        <p className="notfound-elem" style={{ maxWidth: '500px', opacity: 0.8 }}>
          The page you&apos;re looking for doesn&apos;t exist or may have moved.
        </p>
        <div className="notfound-elem" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            type="button"
            onClick={() => navigateWithTransition('/')}
            className="btn-solid"
            data-magnetic
          >
            <RollingText>Return Home</RollingText>
          </button>
          <TransitionLink
            to="/"
            state={{ scrollTo: 'projects' }}
            className="btn-outline"
            data-magnetic
          >
            <RollingText>Explore Projects</RollingText>
          </TransitionLink>
        </div>
      </main>

      <Footer />
    </div>
  );
}
