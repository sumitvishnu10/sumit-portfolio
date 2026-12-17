import { useRef } from 'react';
import { gsap, useGSAP, SplitText, MOTION } from '../../config/motion';

const SKILL_CATEGORIES = [
  {
    title: 'FRONTEND',
    skills: ['React.js', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'GSAP', 'Framer Motion'],
    shape: '50% 50% 50% 50% / 45% 55% 45% 55%',
  },
  {
    title: 'BACKEND',
    skills: ['Node.js', 'Express.js', 'REST APIs'],
    shape: '48% 52% 47% 53% / 54% 46% 51% 49%',
  },
  {
    title: 'DATABASE',
    skills: ['MongoDB', 'MySQL', 'PostgreSQL'],
    shape: '52% 48% 53% 47% / 49% 51% 46% 54%',
  },
  {
    title: 'TOOLS',
    skills: ['Git', 'GitHub', 'Postman', 'Vercel', 'VS Code'],
    shape: '49% 51% 50% 50% / 52% 48% 53% 47%',
  },
];

export default function Skills() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const split = new SplitText('.skills-title', { type: 'words' });

        gsap.from('.skills-landscape-bg', {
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

        gsap.to('.skills-landscape-bg', {
          xPercent: 1,
          rotation: 0.4,
          duration: 5,
          repeat: -1,
          yoyo: true,
          ease: MOTION.ease.sine,
          transformOrigin: 'bottom center',
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: MOTION.scroll.start,
            once: true,
          },
        });

        tl.fromTo(
          '.ability-unlocked',
          { opacity: 0, y: -8, letterSpacing: '1px' },
          { opacity: 0.85, y: 0, letterSpacing: '4px', duration: 0.7, ease: MOTION.ease.out }
        )
          .from(
            split.words,
            {
              opacity: 0,
              y: 20,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.words,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.45'
          )
          .from(
            '.skill-category',
            {
              opacity: 0,
              y: 28,
              scale: 0.96,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.cards,
              ease: MOTION.ease.pop,
              clearProps: 'transform,opacity',
            },
            '-=0.35'
          );

        return () => split.revert();
      });

      mm.add(`${MOTION.queries.finePointer} and ${MOTION.queries.allowMotion}`, () => {
        const cards = sectionRef.current?.querySelectorAll('.skill-category') || [];
        const cleanups = [];
        cards.forEach((card) => {
          const onEnter = () => gsap.to(card, { y: -6, duration: 0.3, ease: MOTION.ease.out });
          const onLeave = () => gsap.to(card, { y: 0, duration: 0.35, ease: MOTION.ease.out });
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
    { scope: sectionRef }
  );

  return (
    <section
      id="skills"
      ref={sectionRef}
      className="skills-landscape"
      style={{
        padding: 'clamp(5rem, 16vh, 10rem) 4vw',
        backgroundColor: 'transparent',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        className="skills-landscape-bg bg-parallax"
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: '-5%',
          left: '-5%',
          right: '-5%',
          bottom: '-5%',
          backgroundImage: "url('/assets/skills_meadow.webp')",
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
          backgroundColor: 'rgba(232, 240, 225, 0.85)',
          zIndex: 0,
        }}
      ></div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <div style={{ position: 'relative', textAlign: 'center', marginBottom: 'clamp(3rem, 6vw, 5rem)' }}>
          <div
            className="ability-unlocked"
            aria-hidden="true"
            style={{
              fontFamily: 'var(--font-primary)',
              fontSize: '0.75rem',
              color: 'var(--color-secondary)',
              textTransform: 'uppercase',
              letterSpacing: '4px',
              marginBottom: '0.75rem',
              opacity: 0.85,
            }}
          >
            SYSTEM: ABILITY UNLOCKED
          </div>
          <h2
            className="skills-title"
            style={{
              fontFamily: 'var(--font-secondary)',
              fontSize: 'clamp(2.25rem, 5vw, 4rem)',
              color: 'var(--color-primary)',
            }}
          >
            FIELD OF EXPERTISE
          </h2>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: 'clamp(1.75rem, 4vw, 3.5rem)',
            justifyItems: 'center',
            maxWidth: '1400px',
            margin: '0 auto',
          }}
        >
          {SKILL_CATEGORIES.map((category) => (
            <div
              key={category.title}
              className="skill-category"
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                padding: '2.75rem 2rem',
                backgroundColor: 'rgba(245, 241, 232, 0.5)',
                border: '1px solid rgba(125, 150, 95, 0.25)',
                borderRadius: category.shape,
                width: '100%',
                maxWidth: '320px',
                textAlign: 'center',
              }}
            >
              <h3
                style={{
                  fontFamily: 'var(--font-primary)',
                  fontSize: '0.9rem',
                  textTransform: 'uppercase',
                  letterSpacing: '2px',
                  color: 'var(--color-secondary)',
                  marginBottom: '1.75rem',
                  fontWeight: 600,
                }}
              >
                {category.title}
              </h3>

              <ul
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0.9rem',
                  alignItems: 'center',
                }}
              >
                {category.skills.map((skill) => (
                  <li
                    key={skill}
                    style={{
                      fontFamily: 'var(--font-primary)',
                      fontSize: '1.02rem',
                      color: 'var(--color-text)',
                      opacity: 0.9,
                    }}
                  >
                    {skill}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
