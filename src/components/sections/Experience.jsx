import { useRef } from 'react';
import { gsap, useGSAP, SplitText, MOTION } from '../../config/motion';

const EXPERIENCES = [
  {
    title: 'Founder & Full-Stack Developer',
    company: 'NYXORA',
    desc: 'Building innovative hardware-software solutions.',
  },
  {
    title: 'Freelance / Full-Stack Developer',
    company: 'Celebrate',
    desc: 'Delivered bespoke web projects for various clients.',
  },
  {
    title: 'Startup Hackathon / Full-Stack + IoT Integration',
    company: 'CHITTI 4.0',
    desc: 'An advanced IoT based system integrating hardware components with a scalable MERN backend.',
  },
];

export default function Experience() {
  const sectionRef = useRef(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const split = new SplitText('.experience-heading', { type: 'words' });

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

        gsap.from('.experience-landscape-bg', {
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

        gsap.to('.firefly', {
          opacity: 0.65,
          scale: 1.15,
          y: 'random(-40, 40)',
          x: 'random(-40, 40)',
          duration: 'random(3, 6)',
          repeat: -1,
          yoyo: true,
          stagger: 0.25,
          ease: MOTION.ease.sine,
        });

        gsap.from('.timeline-road-fill', {
          scaleY: 0,
          transformOrigin: 'top center',
          ease: 'none',
          scrollTrigger: {
            trigger: '.timeline-container',
            start: 'top 65%',
            end: 'bottom 65%',
            scrub: true,
          },
        });

        const rows = gsap.utils.toArray('.experience-row');
        rows.forEach((row) => {
          const card = row.querySelector('.experience-card');
          const marker = row.querySelector('.milestone-marker');

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: row,
              start: 'top 78%',
              once: true,
            },
          });

          tl.from(marker, {
            scale: 0,
            opacity: 0,
            duration: 0.4,
            ease: MOTION.ease.pop,
            clearProps: 'transform,opacity',
          }).from(
            card,
            {
              opacity: 0,
              y: 30,
              duration: MOTION.duration.base,
              ease: MOTION.ease.out,
              clearProps: 'transform,opacity',
            },
            '-=0.2'
          );
        });

        return () => split.revert();
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="experience-landscape"
      style={{
        padding: 'clamp(5rem, 16vh, 10rem) 4vw',
        backgroundColor: 'transparent',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        className="experience-landscape-bg bg-parallax"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: "url('/assets/experience_road.webp')",
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          zIndex: 0,
        }}
      ></div>

      {[...Array(5)].map((_, i) => (
        <div
          key={`firefly-${i}`}
          className="firefly"
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: `${20 + i * 15}%`,
            left: `${10 + i * 20}%`,
            width: '4px',
            height: '4px',
            borderRadius: '50%',
            opacity: 0.35,
            backgroundColor: '#E9C98B',
            boxShadow: '0 0 10px 2px rgba(233, 201, 139, 0.4)',
            zIndex: 0,
          }}
        ></div>
      ))}

      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(225, 224, 234, 0.78)',
          zIndex: 0,
        }}
      ></div>

      <div style={{ position: 'relative', zIndex: 1 }}>
        <h2
          className="experience-heading"
          style={{
            fontFamily: 'var(--font-secondary)',
            fontSize: 'clamp(2.25rem, 5vw, 4rem)',
            textAlign: 'center',
            marginBottom: 'clamp(3.5rem, 10vw, 7rem)',
            color: 'var(--color-primary)',
          }}
        >
          THE JOURNEY SO FAR
        </h2>

        <div
          className="timeline-container"
          style={{
            position: 'relative',
            maxWidth: '1000px',
            margin: '0 auto',
            padding: '0 1vw',
          }}
        >
          <div
            className="timeline-line-base"
            aria-hidden="true"
            style={{
              width: '2px',
              backgroundColor: 'var(--color-earth)',
              opacity: 0.25,
            }}
          ></div>

          <div
            className="timeline-road-fill"
            aria-hidden="true"
            style={{
              width: '4px',
              backgroundColor: 'var(--color-primary)',
              boxShadow: '0 0 10px rgba(38, 59, 43, 0.5)',
              zIndex: 1,
            }}
          ></div>

          {EXPERIENCES.map((exp, index) => {
            const isLeft = index % 2 === 0;
            return (
              <div
                key={`${exp.company}-${index}`}
                className={`experience-row ${isLeft ? 'experience-row--left' : 'experience-row--right'}`}
              >
                <div
                  className="milestone-marker"
                  aria-hidden="true"
                  style={{
                    width: '20px',
                    height: '20px',
                    borderRadius: '50%',
                    backgroundColor: 'var(--color-warm-sunlight)',
                    border: '4px solid var(--color-primary)',
                    zIndex: 2,
                    boxShadow: '0 0 15px rgba(204, 119, 34, 0.6)',
                  }}
                ></div>

                <article
                  className={`experience-card ${isLeft ? 'experience-card--left' : 'experience-card--right'}`}
                  style={{
                    backgroundColor: 'var(--color-cloud)',
                    borderRadius: '16px',
                    border: '1px solid rgba(138, 113, 88, 0.22)',
                    boxShadow: '0 10px 30px rgba(38, 59, 43, 0.05)',
                  }}
                >
                  <h3
                    style={{
                      fontFamily: 'var(--font-secondary)',
                      fontSize: 'clamp(1.75rem, 3.5vw, 2.5rem)',
                      lineHeight: 1.05,
                      marginBottom: '0.75rem',
                      color: 'var(--color-primary)',
                    }}
                  >
                    {exp.company}
                  </h3>
                  <h4
                    style={{
                      fontFamily: 'var(--font-primary)',
                      fontSize: '0.92rem',
                      color: 'var(--color-secondary)',
                      marginBottom: '1rem',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '1px',
                    }}
                  >
                    {exp.title}
                  </h4>
                  <p
                    style={{
                      fontFamily: 'var(--font-primary)',
                      fontSize: '1rem',
                      lineHeight: 1.6,
                      color: 'var(--color-text)',
                      opacity: 0.85,
                    }}
                  >
                    {exp.desc}
                  </p>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
