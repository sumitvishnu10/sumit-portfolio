import { useEffect, useLayoutEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import Footer from '../components/layout/Footer';
import MediaSlot from '../components/ui/MediaSlot';
import TransitionLink from '../components/ui/TransitionLink';
import RollingText from '../components/ui/RollingText';
import { useRouteTransition } from '../context/uiContexts';
import { FEATURED_PROJECTS, getProjectById } from '../data/projects';
import { gsap, useGSAP, MOTION, getQuery, getLenisInstance, refreshScrollTriggers } from '../config/motion';
import { useSplitText } from '../hooks/useSplitText';
import { useMagnetic } from '../hooks/useMagnetic';

export default function ProjectDetail() {
  const { id } = useParams();
  return <ProjectDetailView key={id} id={id} />;
}

function ProjectDetailView({ id }) {
  const pageRef = useRef(null);
  const heroMediaRef = useRef(null);
  const project = getProjectById(id);
  const { navigateWithTransition, consumeFlipSnapshot } = useRouteTransition();

  useSplitText(pageRef, '.detail-title', { scroll: false, delay: 0.1, dependencies: [id] });
  useMagnetic(pageRef, '[data-magnetic]', [id]);

  useLayoutEffect(() => {
    const displayTitle = project?.detailTitle || project?.title;
    document.title = project ? `${displayTitle} | Sumit Vishnu` : 'Project Not Found | Sumit Vishnu';

    const metaDescEl = document.querySelector('meta[name="description"]');
    const prevMetaDesc = metaDescEl?.getAttribute('content') || '';
    if (metaDescEl && project?.metaDescription) {
      metaDescEl.setAttribute('content', project.metaDescription);
    }

    return () => {
      if (metaDescEl && project?.metaDescription) {
        metaDescEl.setAttribute('content', prevMetaDesc);
      }
    };
  }, [id, project]);

  useEffect(() => {
    window.scrollTo(0, 0);
    getLenisInstance()?.scrollTo(0, { immediate: true });
    document.fonts?.ready.then(() => refreshScrollTriggers());
  }, [id, project]);

  useGSAP(
    () => {
      if (!project) return;
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const snap = consumeFlipSnapshot(project.id);
        const mediaEl = heroMediaRef.current;

        if (snap && mediaEl) {
          const dest = mediaEl.getBoundingClientRect();
          if (dest.width && dest.height) {
            const dx = snap.left - dest.left;
            const dy = snap.top - dest.top;
            const sx = snap.width / dest.width;
            const sy = snap.height / dest.height;

            gsap.fromTo(
              mediaEl,
              {
                x: dx,
                y: dy,
                scaleX: sx,
                scaleY: sy,
                transformOrigin: 'top left',
              },
              {
                x: 0,
                y: 0,
                scaleX: 1,
                scaleY: 1,
                duration: 0.72,
                ease: MOTION.ease.expo,
                clearProps: 'transform',
              }
            );
          }
        } else if (mediaEl) {
          gsap.fromTo(
            mediaEl,
            { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.5 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              opacity: 1,
              duration: MOTION.duration.slow,
              ease: MOTION.ease.expo,
              clearProps: 'clipPath,opacity',
            }
          );
        }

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
            '.detail-reveal',
            {
              opacity: 0,
              y: 20,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.items,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.25'
          )
          .from(
            '.detail-highlight-item',
            {
              opacity: 0,
              y: 12,
              duration: 0.35,
              stagger: { amount: 0.32, from: 'start' },
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.3'
          )
          .from(
            '.detail-tech-pill',
            {
              opacity: 0,
              y: 10,
              scale: 0.88,
              duration: 0.35,
              stagger: { amount: 0.24, from: 'start' },
              ease: MOTION.ease.pop,
              clearProps: 'transform,opacity',
            },
            '0.18'
          );
      });

      mm.add(getQuery('reduced'), () => {
        gsap.from('.detail-back, .detail-reveal, .detail-highlight-item, .detail-tech-pill', {
          opacity: 0,
          duration: MOTION.duration.fast,
          ease: MOTION.ease.gentle,
          clearProps: 'opacity',
        });
      });
    },
    { scope: pageRef, dependencies: [id] }
  );

  if (!project) {
    return (
      <div style={{ minHeight: '100svh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-bg)' }}>
        <main
          id="main-content"
          className="section-container"
          style={{
            flex: 1,
            paddingTop: '7rem',
            paddingBottom: '4rem',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'center',
            gap: '1.25rem',
          }}
        >
          <p className="section-kicker">Project Not Found</p>
          <h1 className="detail-notfound-title">We couldn&apos;t find &ldquo;{id}&rdquo;.</h1>
          <p style={{ opacity: 0.8 }}>
            The project route you opened doesn&apos;t match an active case study.
          </p>
          <button
            type="button"
            onClick={() => navigateWithTransition('/', { state: { scrollTo: 'projects' } })}
            className="btn-solid"
            data-magnetic
          >
            <RollingText>View All Projects</RollingText>
          </button>
        </main>
        <Footer />
      </div>
    );
  }

  const displayTitle = project.detailTitle || project.title;
  const displayCategory = project.detailCategory || project.category;
  const techList = project.detailTech || project.tech;
  const currentIndex = FEATURED_PROJECTS.findIndex((p) => p.id === project.id);
  const pool = currentIndex >= 0 ? FEATURED_PROJECTS : [project];
  const idx = Math.max(0, currentIndex);
  const prevProject = pool[(idx - 1 + pool.length) % pool.length];
  const nextProject = pool[(idx + 1) % pool.length];

  return (
    <div ref={pageRef} style={{ minHeight: '100svh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--color-bg)' }}>
      <main
        id="main-content"
        className="section-container detail-main"
      >
        <div className="detail-back" style={{ marginBottom: '2rem' }}>
          <TransitionLink to="/" state={{ scrollTo: 'projects' }} className="detail-back-link">
            <ArrowLeft size={15} aria-hidden="true" />
            <RollingText>Back to Projects</RollingText>
          </TransitionLink>
        </div>

        <header style={{ marginBottom: '2.5rem' }}>
          <div className="detail-reveal detail-meta-row">
            <span className="detail-num">{project.num}</span>
            <span className="section-kicker" style={{ marginBottom: 0 }}>
              {[displayCategory, project.year].filter(Boolean).join(' · ')}
            </span>
          </div>

          <h1 key={project.id} className="detail-title">{displayTitle}</h1>

          <p className="detail-reveal detail-subtitle">{project.summary}</p>
        </header>

        <div ref={heroMediaRef} className="detail-hero-media" style={{ marginBottom: '3rem' }}>
          <MediaSlot
            caption={[displayTitle, project.year].filter(Boolean).join(', ')}
            subcaption={displayCategory}
            aspectRatio={
              project.id === 'chitti-4-0'
                ? '16 / 10'
                : project.id === 'figureverse' || project.id === 'sai-saran-sports'
                  ? '16 / 8.5'
                  : project.id === 'yuva-b2b-supplies' ||
                      project.id === 'kevin-sports' ||
                      project.id === 'celebrate'
                    ? '16 / 8'
                    : '16 / 7'
            }
            tone={project.heroTone || (project.id === 'celebrate' ? 'celebrate-plum' : 'forest')}
            badge={project.num}
            imageSrc={project.imageSrc}
            imageWidth={project.imageWidth}
            imageHeight={project.imageHeight}
            imageFit={project.imageFit}
            imageBg={project.imageBg}
            lightOverlay={project.lightOverlay}
            imageObjectPosition={project.id === 'figureverse' ? 'center 36%' : 'center'}
            imageLoading="eager"
          />
        </div>

        <div className="detail-reveal detail-grid">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div>
              <h2 className="section-kicker">Overview</h2>
              <p style={{ lineHeight: 1.75 }}>{project.description}</p>
              {project.vision && (
                <p
                  style={{
                    lineHeight: 1.7,
                    marginTop: '0.85rem',
                    fontStyle: 'italic',
                    color: 'var(--color-secondary)',
                  }}
                >
                  &ldquo;{project.vision}&rdquo;
                </p>
              )}
            </div>
            {project.problem?.length > 0 && (
              <div>
                <h2 className="section-kicker">Problem</h2>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {project.problem.map((item, i) => (
                    <li key={i} className="detail-highlight-item" style={{ paddingLeft: '1rem', position: 'relative' }}>
                      <span aria-hidden="true" style={{ position: 'absolute', left: 0, color: 'var(--color-earth)' }}>
                        •
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {project.highlights?.length > 0 && (
              <div>
                <h2 className="section-kicker">{project.highlightsTitle || 'Build Highlights'}</h2>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {project.highlights.map((item, i) => (
                    <li
                      key={i}
                      className="detail-highlight-item"
                      style={{
                        paddingLeft: project.numberedHighlights ? '1.55rem' : '1rem',
                        position: 'relative',
                      }}
                    >
                      <span
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          left: 0,
                          color: 'var(--color-earth)',
                          fontWeight: project.numberedHighlights ? 700 : undefined,
                        }}
                      >
                        {project.numberedHighlights ? `${i + 1}.` : '•'}
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {project.keyFeatures?.length > 0 && (
              <div>
                <h2 className="section-kicker">Key Features</h2>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {project.keyFeatures.map((item, i) => (
                    <li key={i} className="detail-highlight-item" style={{ paddingLeft: '1rem', position: 'relative' }}>
                      <span aria-hidden="true" style={{ position: 'absolute', left: 0, color: 'var(--color-earth)' }}>
                        •
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {project.uniqueness?.length > 0 && (
              <div>
                <h2 className="section-kicker">What Makes It Unique</h2>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {project.uniqueness.map((item, i) => (
                    <li key={i} className="detail-highlight-item" style={{ paddingLeft: '1rem', position: 'relative' }}>
                      <span aria-hidden="true" style={{ position: 'absolute', left: 0, color: 'var(--color-earth)' }}>
                        •
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {project.futureScope?.length > 0 && (
              <div>
                <h2 className="section-kicker">Future Scope</h2>
                <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                  {project.futureScope.map((item, i) => (
                    <li key={i} className="detail-highlight-item" style={{ paddingLeft: '1rem', position: 'relative' }}>
                      <span aria-hidden="true" style={{ position: 'absolute', left: 0, color: 'var(--color-earth)' }}>
                        •
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <aside className="detail-aside">
            {project.role && (
              <div>
                <h2 className="section-kicker" style={{ marginBottom: '0.35rem' }}>
                  Role
                </h2>
                <p style={{ fontWeight: 600, color: 'var(--color-primary)' }}>{project.role}</p>
              </div>
            )}

            {techList?.length > 0 && (
              <div>
                <h2 className="section-kicker" style={{ marginBottom: '0.5rem' }}>
                  Tech Stack
                </h2>
                <div className="detail-tech-pills">
                  {techList.map((t) => (
                    <span key={t} className="detail-tech-pill">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-solid"
                  data-magnetic
                >
                  <ExternalLink size={15} className="btn-arrow-icon" aria-hidden="true" />
                  <RollingText>Live Site</RollingText>
                </a>
              )}
              {project.repoUrl && (
                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={project.liveUrl ? 'btn-outline' : 'btn-solid'}
                  data-magnetic
                >
                  <RollingText>View Code on GitHub</RollingText>
                  <ArrowUpRight size={15} className="btn-arrow-icon" aria-hidden="true" />
                </a>
              )}
              {project.caseStudyUrl && (
                <a
                  href={project.caseStudyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={project.liveUrl || project.repoUrl ? 'btn-outline' : 'btn-solid'}
                  data-magnetic
                >
                  <RollingText>{project.caseStudyLabel || 'Case study'}</RollingText>
                  <ArrowUpRight size={15} className="btn-arrow-icon" aria-hidden="true" />
                </a>
              )}
            </div>
          </aside>
        </div>

        {project.gallery?.length > 0 && (
          <section className="detail-reveal detail-gallery" aria-label="Project showcase visuals">
            <h2 className="section-kicker" style={{ marginBottom: '1.25rem' }}>
              Showcase Visuals
            </h2>
            <div className={`detail-gallery-grid ${project.gallery.length <= 2 ? 'detail-gallery-grid--compact' : ''}`}>
              {project.gallery.map((item, i) => (
                <MediaSlot
                  key={item.src || `${item.caption}-${i}`}
                  aspectRatio={item.aspectRatio || '4 / 3'}
                  tone={item.tone || 'twilight'}
                  badge={item.badge || `0${i + 1}`}
                  caption={item.caption}
                  subcaption={item.subcaption}
                  imageSrc={item.src}
                  imageWidth={item.width}
                  imageHeight={item.height}
                  imageFit={item.imageFit}
                  imageBg={item.imageBg}
                  lightOverlay={item.lightOverlay}
                  imageObjectPosition={
                    item.imageObjectPosition ||
                    (item.imageFit === 'contain' ? 'center' : item.src ? 'center 22%' : 'center')
                  }
                  imageLoading="eager"
                  showCaption={false}
                />
              ))}
            </div>
          </section>
        )}

        <nav className="detail-reveal detail-pager" aria-label="Project navigation">
          <TransitionLink to={`/projects/${prevProject.id}`} className="detail-pager-link">
            <ArrowLeft size={16} className="btn-arrow-icon-left" aria-hidden="true" />
            <span>
              <span className="detail-pager-dir">Previous</span>
              <span className="detail-pager-name">
                <RollingText>{prevProject.detailTitle || prevProject.title}</RollingText>
              </span>
            </span>
          </TransitionLink>

          <TransitionLink
            to={`/projects/${nextProject.id}`}
            className="detail-pager-link"
            style={{ marginLeft: 'auto', textAlign: 'right' }}
          >
            <span>
              <span className="detail-pager-dir">Next</span>
              <span className="detail-pager-name">
                <RollingText>{nextProject.detailTitle || nextProject.title}</RollingText>
              </span>
            </span>
            <ArrowRight size={16} className="btn-arrow-icon" aria-hidden="true" />
          </TransitionLink>
        </nav>
      </main>

      <Footer />
    </div>
  );
}
