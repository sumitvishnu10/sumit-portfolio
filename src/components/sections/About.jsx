import { useRef } from 'react';
import { usePanelReveal } from '../../hooks/usePanelReveal';

export default function About() {
  const panelRef = useRef(null);
  usePanelReveal(panelRef);

  return (
    <section
      ref={panelRef}
      id="about"
      className="panel"
      data-panel="about"
      data-label="About"
      data-theme="forest"
    >
      <div className="panel-bg-wrap" aria-hidden="true">
        <img
          src="/assets/about_landscape.webp"
          alt=""
          className="panel-bg"
          width={1024}
          height={1024}
          loading="lazy"
          decoding="async"
        />
      </div>

      <div
        className="panel-wash"
        aria-hidden="true"
        style={{ backgroundColor: 'rgba(252, 250, 245, 0.88)' }}
      />

      <div className="panel-inner">
        <p className="panel-eyebrow panel-fade">00 — Introduction</p>
        <h2 className="panel-heading" style={{ marginBottom: 'clamp(1.75rem, 4vw, 3rem)' }}>
          A LITTLE ABOUT ME
        </h2>

        <div className="about-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
            <p
              className="panel-fade"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'var(--text-xl)',
                fontStyle: 'italic',
                lineHeight: 1.32,
                color: 'var(--color-primary)',
              }}
            >
              &ldquo;Somewhere between writing code and building products, I found that I enjoy
              creating things that people can actually experience.&rdquo;
            </p>
            <p className="panel-fade" style={{ lineHeight: 1.75 }}>
              I&apos;m a Full-Stack MERN Developer, Freelancer, and Startup Builder. My journey
              began with a curiosity for how digital ecosystems function, which evolved into a
              passion for architecting robust, immersive experiences.
            </p>
            <p className="panel-fade" style={{ lineHeight: 1.75 }}>
              As the Founder of NYXORA, I focus on merging aesthetics with powerful
              engineering—creating platforms that don&apos;t just work, but feel natural and alive to
              the user.
            </p>
          </div>

          <div className="about-media panel-media">
            <img
              src="/assets/about_landscape.webp"
              alt="Sunlit forest landscape representing Sumit's creative journey"
              width={1024}
              height={1024}
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
