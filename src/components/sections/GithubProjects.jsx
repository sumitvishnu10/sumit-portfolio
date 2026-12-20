import { useEffect, useRef, useState } from 'react';
import { SOCIAL_LINKS } from '../../config/links';
import { gsap, useGSAP, MOTION, refreshScrollTriggers } from '../../config/motion';
import { usePanelReveal } from '../../hooks/usePanelReveal';

export default function GithubProjects() {
  const panelRef = useRef(null);
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [fetchKey, setFetchKey] = useState(0);

  usePanelReveal(panelRef, { parallax: false });

  useEffect(() => {
    const controller = new AbortController();

    fetch('https://api.github.com/users/sumitvishnu10/repos?sort=updated&per_page=6', {
      signal: controller.signal,
    })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) setRepos(data);
        else setError(true);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setError(true);
        setLoading(false);
      });

    return () => controller.abort();
  }, [fetchKey]);

  useEffect(() => {
    if (!loading) refreshScrollTriggers();
  }, [loading, repos.length, error]);

  useGSAP(
    () => {
      if (loading) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION.queries.allowMotion, () => {
        const targets = repos.length > 0 ? '.github-card' : '.github-fallback';
        gsap.from(targets, {
          opacity: 0,
          y: 20,
          duration: MOTION.duration.base,
          stagger: MOTION.stagger.items,
          ease: MOTION.ease.out,
          clearProps: 'transform,opacity',
        });
      });
    },
    { scope: panelRef, dependencies: [loading, repos.length, error] }
  );

  const handleRetry = () => {
    setLoading(true);
    setError(false);
    setFetchKey((k) => k + 1);
  };

  return (
    <section
      ref={panelRef}
      id="opensource"
      className="panel"
      data-panel="opensource"
      data-label="Open Source"
      data-theme="sky"
      aria-labelledby="opensource-heading"
    >
      <div className="panel-inner">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            gap: '1.5rem',
            flexWrap: 'wrap',
            marginBottom: 'clamp(1.75rem, 4vw, 3rem)',
          }}
        >
          <div>
            <p className="panel-eyebrow panel-fade">Code in Public</p>
            <h2 id="opensource-heading" className="panel-heading">
              OPEN SOURCE
            </h2>
          </div>

          <a
            href={SOCIAL_LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            className="interactive-link clickable panel-fade"
            style={{
              fontSize: 'var(--text-xs)',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.16em',
              color: 'var(--color-primary)',
              borderBottom: '1px solid var(--color-primary)',
            }}
          >
            View Full GitHub
          </a>
        </div>

        {loading && (
          <div className="github-grid" aria-live="polite" aria-label="Loading GitHub repositories">
            {[0, 1, 2].map((slot) => (
              <div key={slot} className="github-card" style={{ opacity: 0.5 }}>
                <div style={{ height: '1.1rem', width: '60%', backgroundColor: 'rgba(38,59,43,0.12)', borderRadius: '6px' }} />
                <div style={{ height: '0.85rem', width: '85%', backgroundColor: 'rgba(38,59,43,0.08)', borderRadius: '6px' }} />
              </div>
            ))}
          </div>
        )}

        {!loading && (error || repos.length === 0) && (
          <div
            role="status"
            className="github-fallback"
            style={{
              padding: '2.25rem',
              backgroundColor: 'rgba(252, 250, 245, 0.88)',
              borderRadius: 'var(--radius-md)',
              border: '1px solid rgba(94, 118, 80, 0.22)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              gap: '1rem',
            }}
          >
            <p style={{ fontWeight: 600, color: 'var(--color-primary)' }}>
              Unable to load live GitHub repositories right now.
            </p>
            <p style={{ opacity: 0.8, fontSize: 'var(--text-sm)' }}>
              You can explore all repositories directly on GitHub or try again.
            </p>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleRetry}
                className="btn-pill clickable"
                style={{ border: '1px solid var(--color-primary)', color: 'var(--color-primary)' }}
              >
                Retry
              </button>
              <a
                href={SOCIAL_LINKS.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pill clickable"
                style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-cloud)' }}
              >
                Open GitHub Profile
              </a>
            </div>
          </div>
        )}

        {!loading && !error && repos.length > 0 && (
          <div className="github-grid">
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
                      fontFamily: 'var(--font-body)',
                      fontSize: 'var(--text-base)',
                      fontWeight: 600,
                      color: 'var(--color-primary)',
                      marginBottom: '0.6rem',
                      wordBreak: 'break-word',
                    }}
                  >
                    {repo.name}
                  </h3>
                  <p style={{ fontSize: 'var(--text-sm)', opacity: 0.8, lineHeight: 1.55 }}>
                    {repo.description || 'No description available for this repository.'}
                  </p>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    marginTop: '1.25rem',
                    fontSize: 'var(--text-xs)',
                    fontWeight: 600,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    color: 'var(--color-secondary)',
                  }}
                >
                  <span>{repo.language || 'Code'}</span>
                  <span aria-label={`${repo.stargazers_count} stars`}>★ {repo.stargazers_count}</span>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
