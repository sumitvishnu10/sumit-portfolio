import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../../data/projects';
import { usePanelReveal } from '../../hooks/usePanelReveal';

function ProjectPanel({ project, isFirst }) {
  const panelRef = useRef(null);
  usePanelReveal(panelRef, { parallax: false });

  return (
    <section
      ref={panelRef}
      id={isFirst ? 'projects' : `project-panel-${project.id}`}
      className="panel"
      data-panel={`project-${project.id}`}
      data-label={`${project.num} ${project.title}`}
      data-theme="sunset"
    >
      <div className="panel-inner">
        <div className="project-panel-grid">
          <div>
            <div className="project-panel-num panel-fade" aria-hidden="true">
              {project.num}
            </div>
            <p className="panel-eyebrow panel-fade">{project.category}</p>
            <h2 className="panel-heading" style={{ marginBottom: '0.85rem' }}>
              <Link to={`/projects/${project.id}`} className="clickable interactive-link">
                {project.title}
              </Link>
            </h2>
            <p
              className="panel-fade"
              style={{
                fontSize: 'var(--text-lg)',
                color: 'var(--color-secondary)',
                marginBottom: '1rem',
                fontWeight: 500,
              }}
            >
              {project.desc}
            </p>
            <p className="panel-fade" style={{ maxWidth: '520px', lineHeight: 1.7 }}>
              {project.summary}
            </p>

            <div className="tech-pills panel-fade">
              {project.tech.map((t) => (
                <span key={t} className="tech-pill">
                  {t}
                </span>
              ))}
            </div>

            <div className="panel-fade" style={{ display: 'flex', gap: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <Link
                to={`/projects/${project.id}`}
                className="btn-pill clickable"
                style={{
                  backgroundColor: 'var(--color-primary)',
                  color: 'var(--color-cloud)',
                }}
              >
                Explore Case Study <ArrowUpRight size={16} aria-hidden="true" />
              </Link>

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="interactive-link clickable"
                  style={{
                    fontSize: 'var(--text-xs)',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.14em',
                    color: 'var(--color-primary)',
                    borderBottom: '1px solid var(--color-primary)',
                    minHeight: '36px',
                  }}
                >
                  GitHub Repo
                </a>
              )}

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="interactive-link clickable"
                  style={{
                    fontSize: 'var(--text-xs)',
                    fontWeight: 600,
                    textTransform: 'uppercase',
                    letterSpacing: '0.14em',
                    color: 'var(--color-primary)',
                    borderBottom: '1px solid var(--color-primary)',
                    minHeight: '36px',
                  }}
                >
                  Live Demo
                </a>
              )}
            </div>
          </div>

          <Link
            to={`/projects/${project.id}`}
            className="project-panel-media panel-media clickable"
            aria-label={`Open ${project.title} project details`}
          >
            <img
              src={project.image}
              alt={`${project.title} — ${project.desc}`}
              width={1024}
              height={1024}
              loading="lazy"
              decoding="async"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function FeaturedProjects() {
  return (
    <>
      {PROJECTS.map((project, index) => (
        <ProjectPanel key={project.id} project={project} isFirst={index === 0} />
      ))}
    </>
  );
}
