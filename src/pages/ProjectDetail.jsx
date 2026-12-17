import { useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ExternalLink } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import MagneticButton from '../components/ui/MagneticButton';
import { PROJECTS, getProjectById } from '../data/projects';
import { gsap, useGSAP, SplitText, MOTION, refreshScrollTriggers } from '../config/motion';

export default function ProjectDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const project = getProjectById(id);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = project
      ? `${project.title} | Sumit Vishnu`
      : 'Project Not Found | Sumit Vishnu';
    document.fonts?.ready.then(() => refreshScrollTriggers());
  }, [id, project]);

  useGSAP(
    () => {
      if (!project) return;
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const split = new SplitText('.detail-title', { type: 'words' });

        const tl = gsap.timeline();
        tl.from('.detail-back', {
          opacity: 0,
          x: -14,
          duration: MOTION.duration.fast,
          ease: MOTION.ease.out,
          clearProps: 'transform,opacity',
        })
          .from(
            split.words,
            {
              opacity: 0,
              y: 22,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.words,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.15'
          )
          .from(
            '.detail-image-frame',
            {
              clipPath: 'inset(0 0 100% 0)',
              scale: 1.03,
              duration: MOTION.duration.slow,
              ease: MOTION.ease.inOut,
              clearProps: 'transform,clipPath',
            },
            '-=0.35'
          )
          .from(
            '.detail-reveal',
            {
              opacity: 0,
              y: 20,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.items,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.55'
          );

        return () => split.revert();
      });
    },
    { scope: pageRef, dependencies: [id] }
  );

  if (!project) {
    return (
      <div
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
            padding: 'clamp(7rem, 16vh, 10rem) 4vw 5rem',
            maxWidth: '900px',
            margin: '0 auto',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'center',
            gap: '1.5rem',
          }}
        >
          <p
            style={{
              fontSize: '0.85rem',
              textTransform: 'uppercase',
              letterSpacing: '2px',
              color: 'var(--color-secondary)',
              fontWeight: 600,
            }}
          >
            Project Not Found
          </p>
          <h1 style={{ fontSize: 'clamp(2.5rem, 6vw, 4.5rem)', color: 'var(--color-primary)' }}>
            We couldn&apos;t find &ldquo;{id}&rdquo;.
          </h1>
          <p style={{ fontSize: '1.05rem', lineHeight: 1.7, color: 'var(--color-text)', opacity: 0.8 }}>
            The project route you opened doesn&apos;t match an active case study. Explore all
            featured builds back on the portfolio.
          </p>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '0.5rem' }}>
            <MagneticButton
              onClick={() => navigate('/', { state: { scrollTo: 'projects' } })}
              style={{
                backgroundColor: 'var(--color-primary)',
                color: 'var(--color-cloud)',
              }}
            >
              View All Projects
            </MagneticButton>
            <Link
              to="/"
              className="clickable interactive-link"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '14px 24px',
                borderRadius: '50px',
                border: '1px solid var(--color-primary)',
                color: 'var(--color-primary)',
                fontSize: '0.85rem',
                textTransform: 'uppercase',
                letterSpacing: '1px',
                fontWeight: 600,
              }}
            >
              Back Home
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const currentIndex = PROJECTS.findIndex((p) => p.id === project.id);
  const prevProject = PROJECTS[(currentIndex - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProject = PROJECTS[(currentIndex + 1) % PROJECTS.length];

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
          padding: 'clamp(7rem, 15vh, 9.5rem) 4vw clamp(4rem, 10vh, 7rem)',
          maxWidth: '1120px',
          width: '100%',
          margin: '0 auto',
        }}
      >
        <div className="detail-back" style={{ marginBottom: '2.5rem' }}>
          <Link
            to="/"
            state={{ scrollTo: 'projects' }}
            className="clickable interactive-link"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.55rem',
              textTransform: 'uppercase',
              fontSize: '0.82rem',
              letterSpacing: '1.5px',
              color: 'var(--color-primary)',
              fontWeight: 600,
              borderBottom: '1px solid var(--color-primary)',
              paddingBottom: '4px',
            }}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Back to Projects
          </Link>
        </div>

        <header style={{ marginBottom: 'clamp(2rem, 5vw, 3.5rem)' }}>
          <div
            className="detail-reveal"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '1rem',
              flexWrap: 'wrap',
              marginBottom: '1rem',
            }}
          >
            <span
              style={{
                fontFamily: 'var(--font-secondary)',
                fontSize: '1.35rem',
                fontStyle: 'italic',
                color: 'var(--color-earth)',
                fontWeight: 600,
              }}
            >
              {project.num}
            </span>
            <span
              style={{
                fontSize: '0.78rem',
                textTransform: 'uppercase',
                letterSpacing: '2px',
                color: 'var(--color-secondary)',
                fontWeight: 600,
              }}
            >
              {project.category}
            </span>
          </div>

          <h1
            className="detail-title"
            style={{
              fontFamily: 'var(--font-secondary)',
              fontSize: 'clamp(2.75rem, 7vw, 5.5rem)',
              color: 'var(--color-primary)',
              lineHeight: 1.02,
              marginBottom: '1rem',
            }}
          >
            {project.title}
          </h1>

          <p
            className="detail-reveal"
            style={{
              fontSize: 'clamp(1.1rem, 2vw, 1.35rem)',
              color: 'var(--color-secondary)',
              lineHeight: 1.5,
              maxWidth: '720px',
            }}
          >
            {project.desc}
          </p>
        </header>

        <div
          className="detail-image-frame"
          style={{
            borderRadius: '20px',
            overflow: 'hidden',
            border: '1px solid rgba(138, 113, 88, 0.22)',
            backgroundColor: 'var(--color-soft-sky)',
            marginBottom: 'clamp(2.5rem, 5vw, 4rem)',
            aspectRatio: '16 / 9',
            maxHeight: '520px',
            width: '100%',
          }}
        >
          <img
            src={project.image}
            alt={`${project.title} — ${project.desc}`}
            width={1024}
            height={1024}
            decoding="async"
            onLoad={refreshScrollTriggers}
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />
        </div>

        <div
          className="detail-reveal"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: 'clamp(2rem, 5vw, 4rem)',
            marginBottom: 'clamp(3rem, 6vw, 5rem)',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <h2
                style={{
                  fontFamily: 'var(--font-primary)',
                  fontSize: '0.85rem',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  color: 'var(--color-secondary)',
                  fontWeight: 600,
                  marginBottom: '0.85rem',
                }}
              >
                Overview
              </h2>
              <p style={{ fontSize: '1.05rem', lineHeight: 1.75, color: 'var(--color-text)' }}>
                {project.summary}
              </p>
            </div>

            <div>
              <h2
                style={{
                  fontFamily: 'var(--font-primary)',
                  fontSize: '0.85rem',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  color: 'var(--color-secondary)',
                  fontWeight: 600,
                  marginBottom: '0.85rem',
                }}
              >
                Build Highlights
              </h2>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {project.highlights.map((item, idx) => (
                  <li
                    key={idx}
                    style={{
                      fontSize: '0.98rem',
                      lineHeight: 1.65,
                      color: 'var(--color-text)',
                      opacity: 0.9,
                      paddingLeft: '1.1rem',
                      position: 'relative',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      style={{
                        position: 'absolute',
                        left: 0,
                        color: 'var(--color-earth)',
                        fontWeight: 700,
                      }}
                    >
                      •
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <aside
            style={{
              padding: 'clamp(1.5rem, 3vw, 2.25rem)',
              borderRadius: '16px',
              backgroundColor: 'var(--color-cloud)',
              border: '1px solid rgba(138, 113, 88, 0.2)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.75rem',
              alignSelf: 'start',
            }}
          >
            <div>
              <h2
                style={{
                  fontFamily: 'var(--font-primary)',
                  fontSize: '0.8rem',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  color: 'var(--color-secondary)',
                  fontWeight: 600,
                  marginBottom: '0.5rem',
                }}
              >
                Role
              </h2>
              <p style={{ fontSize: '1rem', color: 'var(--color-primary)', fontWeight: 500 }}>
                {project.role}
              </p>
            </div>

            <div>
              <h2
                style={{
                  fontFamily: 'var(--font-primary)',
                  fontSize: '0.8rem',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  color: 'var(--color-secondary)',
                  fontWeight: 600,
                  marginBottom: '0.75rem',
                }}
              >
                Tech Stack
              </h2>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {project.tech.map((t) => (
                  <span
                    key={t}
                    style={{
                      padding: '6px 14px',
                      borderRadius: '999px',
                      backgroundColor: 'rgba(125, 150, 95, 0.14)',
                      border: '1px solid rgba(94, 118, 80, 0.22)',
                      fontSize: '0.85rem',
                      color: 'var(--color-primary)',
                      fontWeight: 500,
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem', paddingTop: '0.5rem' }}>
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="clickable interactive-link"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.6rem',
                    padding: '12px 22px',
                    borderRadius: '999px',
                    backgroundColor: 'var(--color-primary)',
                    color: 'var(--color-cloud)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '1.5px',
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
                  </svg>
                  View Source on GitHub
                </a>
              )}

              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="clickable interactive-link"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.6rem',
                    padding: '12px 22px',
                    borderRadius: '999px',
                    border: '1px solid var(--color-primary)',
                    color: 'var(--color-primary)',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '1.5px',
                  }}
                >
                  <ExternalLink size={16} aria-hidden="true" />
                  Live Demo
                </a>
              ) : (
                <p
                  style={{
                    fontSize: '0.84rem',
                    color: 'var(--color-text)',
                    opacity: 0.7,
                    fontStyle: 'italic',
                  }}
                >
                  Live deployment link will be added once published.
                </p>
              )}
            </div>
          </aside>
        </div>

        <nav
          className="detail-reveal"
          aria-label="Project navigation"
          style={{
            borderTop: '1px solid rgba(138, 113, 88, 0.25)',
            paddingTop: '2.5rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1.5rem',
            flexWrap: 'wrap',
          }}
        >
          <Link
            to={`/project/${prevProject.id}`}
            className="clickable interactive-link"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.75rem',
              color: 'var(--color-primary)',
            }}
          >
            <ArrowLeft size={18} aria-hidden="true" />
            <span>
              <span
                style={{
                  display: 'block',
                  fontSize: '0.72rem',
                  textTransform: 'uppercase',
                  letterSpacing: '1.5px',
                  color: 'var(--color-secondary)',
                }}
              >
                Previous
              </span>
              <span style={{ fontFamily: 'var(--font-secondary)', fontSize: '1.35rem', fontWeight: 600 }}>
                {prevProject.title}
              </span>
            </span>
          </Link>

          <Link
            to={`/project/${nextProject.id}`}
            className="clickable interactive-link"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.75rem',
              color: 'var(--color-primary)',
              textAlign: 'right',
              marginLeft: 'auto',
            }}
          >
            <span>
              <span
                style={{
                  display: 'block',
                  fontSize: '0.72rem',
                  textTransform: 'uppercase',
                  letterSpacing: '1.5px',
                  color: 'var(--color-secondary)',
                }}
              >
                Next
              </span>
              <span style={{ fontFamily: 'var(--font-secondary)', fontSize: '1.35rem', fontWeight: 600 }}>
                {nextProject.title}
              </span>
            </span>
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </nav>
      </main>

      <Footer />
    </div>
  );
}
