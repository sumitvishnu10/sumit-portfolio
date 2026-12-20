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
    document.title = project ? `${project.title} | Sumit Vishnu` : 'Project Not Found | Sumit Vishnu';
    document.fonts?.ready.then(() => refreshScrollTriggers());
  }, [id, project]);

  useGSAP(
    () => {
      if (!project) return;
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const split = new SplitText('.detail-title', { type: 'lines,words', mask: 'lines' });

        gsap
          .timeline()
          .from('.detail-back', {
            opacity: 0,
            x: -14,
            duration: MOTION.duration.fast,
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
            '-=0.15'
          )
          .from(
            '.detail-image-frame',
            {
              clipPath: 'inset(0 0 100% 0)',
              scale: 1.04,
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
      <div style={{ minHeight: '100svh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-bg)' }}>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <Navbar />
        <main
          id="main-content"
          style={{
            flex: 1,
            padding: 'calc(var(--nav-height) + 4rem) var(--gutter) 4rem',
            maxWidth: '900px',
            margin: '0 auto',
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'center',
            gap: '1.25rem',
          }}
        >
          <p className="panel-eyebrow">Project Not Found</p>
          <h1 className="panel-heading">We couldn&apos;t find &ldquo;{id}&rdquo;.</h1>
          <p style={{ opacity: 0.8 }}>
            The project route you opened doesn&apos;t match an active case study.
          </p>
          <MagneticButton
            onClick={() => navigate('/', { state: { scrollTo: 'projects' } })}
            style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-cloud)' }}
          >
            View All Projects
          </MagneticButton>
        </main>
        <Footer />
      </div>
    );
  }

  const currentIndex = PROJECTS.findIndex((p) => p.id === project.id);
  const prevProject = PROJECTS[(currentIndex - 1 + PROJECTS.length) % PROJECTS.length];
  const nextProject = PROJECTS[(currentIndex + 1) % PROJECTS.length];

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
          padding: 'calc(var(--nav-height) + 2.5rem) var(--gutter) 4rem',
          maxWidth: '1160px',
          width: '100%',
          margin: '0 auto',
        }}
      >
        <div className="detail-back" style={{ marginBottom: '2rem' }}>
          <Link
            to="/"
            state={{ scrollTo: 'projects' }}
            className="interactive-link clickable"
            style={{
              fontSize: 'var(--text-xs)',
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.14em',
              color: 'var(--color-primary)',
              borderBottom: '1px solid var(--color-primary)',
            }}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            Back to Projects
          </Link>
        </div>

        <header style={{ marginBottom: '2.5rem' }}>
          <div className="detail-reveal" style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginBottom: '0.75rem' }}>
            <span style={{ fontFamily: 'var(--font-display)', fontStyle: 'italic', fontSize: '1.5rem', color: 'var(--color-earth)', fontWeight: 600 }}>
              {project.num}
            </span>
            <span className="panel-eyebrow" style={{ marginBottom: 0 }}>
              {project.category}
            </span>
          </div>

          <h1
            className="detail-title"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-2xl)',
              color: 'var(--color-primary)',
              marginBottom: '0.75rem',
            }}
          >
            {project.title}
          </h1>

          <p className="detail-reveal" style={{ fontSize: 'var(--text-lg)', color: 'var(--color-secondary)' }}>
            {project.desc}
          </p>
        </header>

        <div
          className="detail-image-frame"
          style={{
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            aspectRatio: '16 / 9',
            maxHeight: '500px',
            backgroundColor: 'var(--color-soft-sky)',
            border: '1px solid rgba(138, 113, 88, 0.22)',
            marginBottom: '3rem',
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
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        </div>

        <div
          className="detail-reveal"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '2.5rem',
            marginBottom: '3.5rem',
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <h2 className="panel-eyebrow">Overview</h2>
              <p style={{ lineHeight: 1.75 }}>{project.summary}</p>
            </div>
            <div>
              <h2 className="panel-eyebrow">Build Highlights</h2>
              <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                {project.highlights.map((item, idx) => (
                  <li key={idx} style={{ paddingLeft: '1rem', position: 'relative' }}>
                    <span aria-hidden="true" style={{ position: 'absolute', left: 0, color: 'var(--color-earth)' }}>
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
              padding: '2rem',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'var(--color-cloud)',
              border: '1px solid rgba(138, 113, 88, 0.2)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1.5rem',
              alignSelf: 'start',
            }}
          >
            <div>
              <h2 className="panel-eyebrow" style={{ marginBottom: '0.35rem' }}>
                Role
              </h2>
              <p style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{project.role}</p>
            </div>
            <div>
              <h2 className="panel-eyebrow" style={{ marginBottom: '0.5rem' }}>
                Tech Stack
              </h2>
              <div className="tech-pills" style={{ margin: 0 }}>
                {project.tech.map((t) => (
                  <span key={t} className="tech-pill">
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pill clickable"
                  style={{ backgroundColor: 'var(--color-primary)', color: 'var(--color-cloud)' }}
                >
                  View Source on GitHub
                </a>
              )}
              {project.liveUrl ? (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-pill clickable"
                  style={{ border: '1px solid var(--color-primary)', color: 'var(--color-primary)' }}
                >
                  <ExternalLink size={15} aria-hidden="true" /> Live Demo
                </a>
              ) : (
                <p style={{ fontSize: 'var(--text-xs)', fontStyle: 'italic', opacity: 0.72 }}>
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
            paddingTop: '2rem',
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem',
          }}
        >
          <Link to={`/projects/${prevProject.id}`} className="interactive-link clickable">
            <ArrowLeft size={16} aria-hidden="true" />
            <span>
              <span style={{ display: 'block', fontSize: 'var(--text-xs)', color: 'var(--color-secondary)' }}>
                Previous
              </span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600 }}>
                {prevProject.title}
              </span>
            </span>
          </Link>

          <Link to={`/projects/${nextProject.id}`} className="interactive-link clickable" style={{ marginLeft: 'auto', textAlign: 'right' }}>
            <span>
              <span style={{ display: 'block', fontSize: 'var(--text-xs)', color: 'var(--color-secondary)' }}>
                Next
              </span>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-lg)', fontWeight: 600 }}>
                {nextProject.title}
              </span>
            </span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </nav>
      </main>

      <Footer />
    </div>
  );
}
