import { useEffect, useRef, useState } from 'react';
import { SOCIAL_LINKS } from '../../config/links';
import { gsap, useGSAP, SplitText, MOTION, refreshScrollTriggers } from '../../config/motion';

export default function GithubProjects() {
  const sectionRef = useRef(null);
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [fetchKey, setFetchKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetch('https://api.github.com/users/sumitvishnu10/repos?sort=updated&per_page=6', {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(`GitHub API ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setRepos(data);
        } else {
          setError(true);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(true);
        setLoading(false);
      });

    return () => controller.abort();
  }, [fetchKey]);

  // Refresh ScrollTrigger measurements after dynamic GitHub section settles
  useEffect(() => {
    if (!loading) {
      refreshScrollTriggers();
    }
  }, [loading, repos.length, error]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const split = new SplitText('#opensource-heading', { type: 'words' });

        gsap.from(split.words, {
          opacity: 0,
          y: 18,
          duration: MOTION.duration.base,
          stagger: MOTION.stagger.words,
          ease: MOTION.ease.out,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: MOTION.scroll.start,
            once: true,
          },
        });

        return () => split.revert();
      });
    },
    { scope: sectionRef }
  );

  useGSAP(
    () => {
      if (loading) return;
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const targets = repos.length > 0 ? '.github-card' : '.github-fallback';
        gsap.from(targets, {
          opacity: 0,
          y: 22,
          duration: MOTION.duration.base,
          stagger: MOTION.stagger.items,
          ease: MOTION.ease.out,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: MOTION.scroll.earlyStart,
            once: true,
          },
        });
      });

      mm.add(`${MOTION.queries.finePointer} and ${MOTION.queries.allowMotion}`, () => {
        const cards = sectionRef.current?.querySelectorAll('a.github-card') || [];
        const cleanups = [];
        cards.forEach((card) => {
          const onEnter = () => gsap.to(card, { y: -5, duration: 0.28, ease: MOTION.ease.out });
          const onLeave = () => gsap.to(card, { y: 0, duration: 0.3, ease: MOTION.ease.out });
          card.addEventListener('mouseenter', onEnter);
          card.addEventListener('mouseleave', onLeave);
          cleanups.push(() => {
            card.removeEventListener('mouseenter', onEnter);
            card.removeEventListener('mouseleave', onLeave);
          });
        });
        return () => cleanups.forEach((fn) => fn());
      });
    },
    { scope: sectionRef, dependencies: [loading, repos.length, error] }
  );

  const handleRetry = () => {
    setLoading(true);
    setError(false);
    setFetchKey((prev) => prev + 1);
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="opensource-heading"
      style={{
        padding: 'clamp(4rem, 12vh, 8rem) 4vw',
        backgroundColor: 'var(--color-soft-sky)',
        color: 'var(--color-text)',
        position: 'relative',
      }}
    >
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '1.5rem',
            flexWrap: 'wrap',
            marginBottom: 'clamp(2.5rem, 6vh, 4.5rem)',
          }}
        >
          <h2
            id="opensource-heading"
            style={{
              fontFamily: 'var(--font-secondary)',
              fontSize: 'clamp(2rem, 4vw, 3rem)',
              lineHeight: 1,
              textTransform: 'uppercase',
              color: 'var(--color-primary)',
            }}
          >
            Open
            <br />
            Source
          </h2>
          <a
            href={SOCIAL_LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            className="clickable interactive-link"
            style={{
              fontFamily: 'var(--font-primary)',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              fontSize: '0.85rem',
              borderBottom: '1px solid var(--color-primary)',
              color: 'var(--color-primary)',
              paddingBottom: '4px',
            }}
          >
            View Full GitHub
          </a>
        </div>

        {loading && (
          <div
            aria-live="polite"
            aria-label="Loading GitHub repositories"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '2rem',
            }}
          >
            {[0, 1, 2].map((slot) => (
              <div key={slot} className="github-card" style={{ opacity: 0.55 }}>
                <div>
                  <div
                    style={{
                      height: '1.25rem',
                      width: '60%',
                      backgroundColor: 'rgba(38, 59, 43, 0.12)',
                      borderRadius: '6px',
                      marginBottom: '1rem',
                    }}
                  />
                  <div
                    style={{
                      height: '0.9rem',
                      width: '90%',
                      backgroundColor: 'rgba(38, 59, 43, 0.08)',
                      borderRadius: '6px',
                      marginBottom: '0.5rem',
                    }}
                  />
                  <div
                    style={{
                      height: '0.9rem',
                      width: '70%',
                      backgroundColor: 'rgba(38, 59, 43, 0.08)',
                      borderRadius: '6px',
                    }}
                  />
                </div>
                <div
                  style={{
                    height: '0.8rem',
                    width: '40%',
                    backgroundColor: 'rgba(38, 59, 43, 0.08)',
                    borderRadius: '6px',
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {!loading && (error || repos.length === 0) && (
          <div
            role="status"
            className="github-fallback"
            style={{
              padding: '2.5rem',
              backgroundColor: 'var(--color-cloud)',
              border: '1px solid rgba(125, 150, 95, 0.25)',
              borderRadius: '14px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: '1rem',
            }}
          >
            <p style={{ fontSize: '1rem', color: 'var(--color-primary)', fontWeight: 500 }}>
              Unable to load live repositories right now.
            </p>
            <p style={{ fontSize: '0.92rem', color: 'var(--color-text)', opacity: 0.78 }}>
              You can browse all open-source repositories directly on GitHub or try fetching again.
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
              <button
                type="button"
                onClick={handleRetry}
                className="clickable interactive-link"
                style={{
                  padding: '10px 20px',
                  borderRadius: '999px',
                  border: '1px solid var(--color-primary)',
                  backgroundColor: 'transparent',
                  color: 'var(--color-primary)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '1.2px',
                }}
              >
                Retry
              </button>
              <a
                href={SOCIAL_LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                className="clickable interactive-link"
                style={{
                  padding: '10px 20px',
                  borderRadius: '999px',
                  backgroundColor: 'var(--color-primary)',
                  color: 'var(--color-cloud)',
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  letterSpacing: '1.2px',
                }}
              >
                Open GitHub Profile
              </a>
            </div>
          </div>
        )}

        {!loading && !error && repos.length > 0 && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '2rem',
            }}
          >
            {repos.map((repo) => (
              <a
                key={repo.id}
                href={repo.html_url}
                target="_blank"
                rel="noopener noreferrer"
                className="github-card clickable"
              >
                <div>
                  <h3
                    style={{
                      fontFamily: 'var(--font-primary)',
                      fontSize: '1.2rem',
                      marginBottom: '0.9rem',
                      color: 'var(--color-primary)',
                      fontWeight: 600,
                      wordBreak: 'break-word',
                    }}
                  >
                    {repo.name}
                  </h3>
                  <p
                    style={{
                      color: 'var(--color-text)',
                      opacity: 0.78,
                      fontSize: '0.92rem',
                      lineHeight: 1.6,
                    }}
                  >
                    {repo.description || 'No description available for this repository.'}
                  </p>
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: '1.75rem',
                    fontSize: '0.8rem',
                    color: 'var(--color-secondary)',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    fontWeight: 500,
                  }}
                >
                  <span>{repo.language || 'Code'}</span>
                  <span aria-label={`${repo.stargazers_count} stars`}>
                    ★ {repo.stargazers_count}
                  </span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
