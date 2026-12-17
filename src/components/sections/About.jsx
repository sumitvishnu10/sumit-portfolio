import { useRef } from 'react';
import { gsap, useGSAP, SplitText, MOTION } from '../../config/motion';

export default function About() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const split = new SplitText('.about-title', { type: 'words' });

        gsap.from('.about-landscape-bg', {
          opacity: 0,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top bottom',
            end: 'center center',
            scrub: 1,
          },
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: MOTION.scroll.start,
            once: true,
          },
        });

        tl.from(split.words, {
          opacity: 0,
          y: 22,
          duration: MOTION.duration.base,
          stagger: MOTION.stagger.words,
          ease: MOTION.ease.out,
          clearProps: 'transform,opacity',
        })
          .from(
            '.about-landscape-panel',
            {
              clipPath: 'inset(0 100% 0 0)',
              scale: 1.05,
              duration: MOTION.duration.slow,
              ease: MOTION.ease.inOut,
              clearProps: 'transform,clipPath',
            },
            '-=0.45'
          )
          .from(
            '.about-quote',
            {
              opacity: 0,
              x: -20,
              duration: MOTION.duration.base,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.65'
          )
          .from(
            '.about-desc p',
            {
              opacity: 0,
              y: 18,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.items,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.45'
          );

        return () => split.revert();
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="about"
      ref={sectionRef}
      style={{
        padding: 'clamp(5rem, 16vh, 10rem) 4vw',
        backgroundColor: 'transparent',
        color: 'var(--color-text)',
        display: 'flex',
        flexDirection: 'column',
        gap: '3rem',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        className="about-landscape-bg bg-parallax"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: "url('/assets/about_landscape.webp')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          zIndex: 0,
        }}
      ></div>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(252, 250, 245, 0.85)',
          zIndex: 0,
        }}
      ></div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <h2
          className="about-title"
          style={{
            fontFamily: 'var(--font-secondary)',
            fontSize: 'clamp(2.25rem, 5vw, 4rem)',
            textAlign: 'center',
            marginBottom: 'clamp(2rem, 5vw, 3.5rem)',
          }}
        >
          A LITTLE ABOUT ME
        </h2>

        <div className="about-grid">
          <div className="about-text-col">
            <p
              className="about-quote"
              style={{
                fontFamily: 'var(--font-secondary)',
                fontSize: 'clamp(1.4rem, 3vw, 2.2rem)',
                lineHeight: 1.4,
                color: 'var(--color-primary)',
                marginBottom: '1.75rem',
                fontStyle: 'italic',
              }}
            >
              &ldquo;Somewhere between writing code and building products, I found that I enjoy
              creating things that people can actually experience.&rdquo;
            </p>

            <div
              className="about-desc"
              style={{
                fontFamily: 'var(--font-primary)',
                fontSize: '1.05rem',
                lineHeight: 1.8,
                display: 'flex',
                flexDirection: 'column',
                gap: '1.25rem',
              }}
            >
              <p>
                I&apos;m a Full-Stack MERN Developer, Freelancer, and Startup Builder. My journey
                began with a curiosity for how digital ecosystems function, which evolved into a
                passion for architecting robust, immersive experiences.
              </p>
              <p>
                As the Founder of NYXORA, I focus on merging aesthetics with powerful
                engineering—creating platforms that don&apos;t just work, but feel natural and alive
                to the user.
              </p>
            </div>
          </div>

          <div
            className="about-landscape-panel"
            role="img"
            aria-label="Sunlit forest clearing illustration representing Sumit's creative journey"
            style={{
              backgroundColor: 'var(--color-primary)',
              borderRadius: '16px',
              overflow: 'hidden',
              position: 'relative',
              backgroundImage: "url('/assets/about_landscape.webp')",
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to right, transparent, rgba(0,0,0,0.1))',
                pointerEvents: 'none',
              }}
            ></div>
          </div>
        </div>
      </div>
    </section>
  );
}
