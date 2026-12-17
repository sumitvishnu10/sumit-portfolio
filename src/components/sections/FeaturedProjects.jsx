import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { PROJECTS } from '../../data/projects';
import { gsap, useGSAP, SplitText, MOTION } from '../../config/motion';

export default function FeaturedProjects() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const split = new SplitText('.projects-title', { type: 'words' });

        gsap.from(split.words, {
          opacity: 0,
          y: 22,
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

      mm.add(`${MOTION.queries.desktop} and ${MOTION.queries.allowMotion}`, () => {
        const container = sectionRef.current?.querySelector('.projects-track');
        if (!container) return;

        const getScrollAmount = () => Math.max(0, container.scrollWidth - window.innerWidth);

        const scrollTween = gsap.to(container, {
          x: () => -getScrollAmount(),
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            pin: true,
            scrub: 1,
            start: 'center center',
            end: () => `+=${Math.max(1, getScrollAmount())}`,
            invalidateOnRefresh: true,
          },
        });

        gsap.utils.toArray('.project-image').forEach((img) => {
          gsap.fromTo(
            img,
            { x: -20 },
            {
              x: 20,
              ease: 'none',
              scrollTrigger: {
                trigger: img.closest('.project-card'),
                containerAnimation: scrollTween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            }
          );
        });

        const cards = sectionRef.current.querySelectorAll('.project-card');
        const cleanups = [];
        cards.forEach((card) => {
          const img = card.querySelector('.project-image');
          const arrow = card.querySelector('.project-arrow');
          const onEnter = () => {
            gsap.to(card, { scale: 1.015, duration: 0.4, ease: MOTION.ease.out });
            if (img) gsap.to(img, { scale: 1.04, duration: 0.5, ease: MOTION.ease.out });
            if (arrow) gsap.to(arrow, { x: 4, duration: 0.3, ease: MOTION.ease.out });
          };
          const onLeave = () => {
            gsap.to(card, { scale: 1, duration: 0.4, ease: MOTION.ease.out });
            if (img) gsap.to(img, { scale: 1, duration: 0.5, ease: MOTION.ease.out });
            if (arrow) gsap.to(arrow, { x: 0, duration: 0.3, ease: MOTION.ease.out });
          };
          card.addEventListener('mouseenter', onEnter);
          card.addEventListener('mouseleave', onLeave);
          cleanups.push(() => {
            card.removeEventListener('mouseenter', onEnter);
            card.removeEventListener('mouseleave', onLeave);
          });
        });

        return () => cleanups.forEach((fn) => fn());
      });

      mm.add(`${MOTION.queries.belowDesktop} and ${MOTION.queries.allowMotion}`, () => {
        gsap.from('.project-card', {
          opacity: 0,
          y: 28,
          scale: 0.97,
          duration: MOTION.duration.base,
          stagger: MOTION.stagger.cards,
          ease: MOTION.ease.out,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.projects-track',
            start: MOTION.scroll.earlyStart,
            once: true,
          },
        });

        gsap.utils.toArray('.project-image').forEach((img) => {
          gsap.fromTo(
            img,
            { yPercent: -5 },
            {
              yPercent: 5,
              ease: 'none',
              scrollTrigger: {
                trigger: img.closest('.project-card'),
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="projects"
      ref={sectionRef}
      style={{
        padding: 'clamp(5rem, 16vh, 10rem) 0',
        backgroundColor: 'var(--color-bg)',
        overflow: 'hidden',
      }}
    >
      <h2
        className="projects-title"
        style={{
          fontFamily: 'var(--font-secondary)',
          fontSize: 'clamp(2.25rem, 5vw, 4rem)',
          textAlign: 'center',
          marginBottom: 'clamp(3rem, 6vw, 5rem)',
          color: 'var(--color-primary)',
          padding: '0 4vw',
        }}
      >
        PLACES I&apos;VE BUILT
      </h2>

      <div className="projects-track">
        {PROJECTS.map((proj) => (
          <article
            key={proj.id}
            className="project-card"
            style={{
              backgroundColor: 'var(--color-cloud)',
              border: '1px solid rgba(138, 113, 88, 0.22)',
              borderRadius: '16px',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
            }}
          >
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '280px',
                backgroundColor: 'var(--color-soft-sky)',
                overflow: 'hidden',
              }}
            >
              <img
                className="project-image"
                src={proj.image}
                alt={`${proj.title} — ${proj.desc}`}
                width={1024}
                height={1024}
                loading="lazy"
                decoding="async"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  opacity: 0.92,
                }}
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to bottom, transparent 60%, var(--color-cloud) 100%)',
                  pointerEvents: 'none',
                }}
              ></div>
            </div>

            <div style={{ padding: 'clamp(1.5rem, 3vw, 2.5rem)', display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
              <div
                style={{
                  fontFamily: 'var(--font-secondary)',
                  fontSize: '1.2rem',
                  color: 'var(--color-earth)',
                  marginBottom: '0.75rem',
                  fontStyle: 'italic',
                  fontWeight: 600,
                }}
              >
                {proj.num}
              </div>

              <h3
                style={{
                  fontFamily: 'var(--font-primary)',
                  fontSize: '1.45rem',
                  fontWeight: 600,
                  color: 'var(--color-primary)',
                  letterSpacing: '1px',
                  marginBottom: '0.5rem',
                }}
              >
                {proj.title}
              </h3>

              <p
                style={{
                  fontFamily: 'var(--font-primary)',
                  fontSize: '1rem',
                  color: 'var(--color-secondary)',
                  marginBottom: '1.5rem',
                  lineHeight: 1.6,
                }}
              >
                {proj.desc}
              </p>

              <div
                style={{
                  fontFamily: 'var(--font-primary)',
                  fontSize: '0.85rem',
                  color: 'var(--color-text)',
                  opacity: 0.78,
                  marginBottom: '2rem',
                  display: 'flex',
                  gap: '0.5rem',
                  flexWrap: 'wrap',
                }}
              >
                {proj.tech.map((t, i) => (
                  <span key={t}>
                    {t}
                    {i < proj.tech.length - 1 ? ' • ' : ''}
                  </span>
                ))}
              </div>

              <div style={{ marginTop: 'auto', display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                <Link
                  to={`/project/${proj.id}`}
                  className="clickable interactive-link"
                  style={{
                    fontFamily: 'var(--font-primary)',
                    fontSize: '0.8rem',
                    textTransform: 'uppercase',
                    letterSpacing: '2px',
                    color: 'var(--color-primary)',
                    fontWeight: 600,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                  }}
                >
                  View Project{' '}
                  <span className="project-arrow" style={{ display: 'inline-block', color: 'var(--color-earth)' }}>
                    →
                  </span>
                </Link>

                {proj.liveUrl && (
                  <a
                    href={proj.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="clickable interactive-link"
                    style={{
                      fontFamily: 'var(--font-primary)',
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: '2px',
                      color: 'var(--color-primary)',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    Live Demo
                  </a>
                )}

                {proj.githubUrl && (
                  <a
                    href={proj.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="clickable interactive-link"
                    style={{
                      fontFamily: 'var(--font-primary)',
                      fontSize: '0.8rem',
                      textTransform: 'uppercase',
                      letterSpacing: '2px',
                      color: 'var(--color-primary)',
                      fontWeight: 600,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                    }}
                  >
                    GitHub
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
