import { useRef } from 'react';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import Marquee from '../ui/Marquee';
import RollingText from '../ui/RollingText';
import { ALL_SKILLS, SKILLS } from '../../data/skills';
import { EDUCATION } from '../../data/education';
import { CERTIFICATIONS } from '../../data/certifications';
import { gsap, useGSAP, ScrollTrigger, SplitText, MOTION, scrollToTarget } from '../../config/motion';
import { useReveal } from '../../hooks/useReveal';
import { useMagnetic } from '../../hooks/useMagnetic';

const ROW_ONE_TECH = [...SKILLS.Frontend, ...SKILLS.Languages];
const ROW_TWO_TECH = [...SKILLS.Backend, ...SKILLS.Databases];
const ROW_THREE_TECH = [...SKILLS['AI / Computer Vision'], ...SKILLS['Tools & Platforms']];

const RENDERED_COUNT = ROW_ONE_TECH.length + ROW_TWO_TECH.length + ROW_THREE_TECH.length;
const OUTLINE_TEXT = 'JAVA · JAVASCRIPT · REACT.JS · NODE.JS · MONGODB · YOLOV8 · OPENCV · ';
const SKILL_GROUPS = Object.entries(SKILLS);

export default function SkillsAndCerts() {
  const sectionRef = useRef(null);
  const outlineTrackRef = useRef(null);

  useReveal(sectionRef, '.sc-cert-card--certs', { trigger: '#certifications', start: 'top 84%' });
  useReveal(sectionRef, '.sc-cgpa-num', {
    type: 'counter',
    duration: MOTION.education.cgpaDuration,
    start: 'top 88%',
  });
  useMagnetic(sectionRef, '[data-magnetic]');

  useGSAP(
    () => {
      const track = outlineTrackRef.current;
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        const splitMain = new SplitText('.sc-heading-main', { type: 'lines', mask: 'lines' });
        gsap
          .timeline({
            scrollTrigger: {
              trigger: '.sc-heading',
              start: 'top 85%',
              once: true,
            },
          })
          .from(splitMain.lines, {
            yPercent: 110,
            duration: MOTION.duration.base,
            ease: MOTION.ease.expo,
            clearProps: 'transform',
          })
          .from(
            '.sc-heading-amp-symbol',
            {
              scale: 0.4,
              rotation: -20,
              opacity: 0,
              duration: 0.85,
              ease: MOTION.ease.magnetic,
              clearProps: 'transform,opacity',
            },
            '-=0.55'
          );

        if (!track) return () => splitMain.revert();

        let singleWidth = track.scrollWidth / 2;
        if (!singleWidth || singleWidth <= 0) singleWidth = 900;
        let wrapX = gsap.utils.wrap(-singleWidth, 0);
        let offset = 0;

        const speedState = { mult: 1 };
        const speedTo = gsap.quickTo(speedState, 'mult', { duration: 0.5, ease: MOTION.ease.out });
        let idleTimer = null;

        const tick = () => {
          const dt = gsap.ticker.deltaRatio() / 60;
          offset -= 32 * speedState.mult * dt;
          gsap.set(track, { x: wrapX(offset) });
        };
        gsap.ticker.add(tick);

        const trig = ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            const vel = self.getVelocity();
            if (Math.abs(vel) < 35) return;
            speedTo(self.direction + gsap.utils.clamp(-3.5, 3.5, vel / 550));
            clearTimeout(idleTimer);
            idleTimer = setTimeout(() => speedTo(1), 240);
          },
        });

        const groupCards = Array.from(sectionRef.current?.querySelectorAll('.sc-group-card') || []);
        const groupTitles = Array.from(sectionRef.current?.querySelectorAll('.sc-group-title') || []);
        const groupPills = Array.from(sectionRef.current?.querySelectorAll('.sc-group-pill') || []);
        const splitGroupTitles = groupTitles.length
          ? new SplitText(groupTitles, { type: 'lines', mask: 'lines' })
          : null;

        if (groupCards.length) {
          const groupsTl = gsap.timeline({
            scrollTrigger: {
              trigger: '.sc-groups-grid',
              start: 'top 82%',
              once: true,
            },
          });

          groupsTl.from(groupCards, {
            y: MOTION.skills.cardY,
            opacity: 0,
            duration: MOTION.skills.cardDuration,
            stagger: MOTION.skills.cardStagger,
            ease: MOTION.ease.out,
            clearProps: 'transform,opacity',
          });

          if (splitGroupTitles?.lines?.length) {
            groupsTl.from(
              splitGroupTitles.lines,
              {
                yPercent: 110,
                duration: MOTION.duration.base,
                stagger: 0.05,
                ease: MOTION.ease.expo,
                clearProps: 'transform',
              },
              0.12
            );
          }

          if (groupPills.length) {
            groupsTl.from(
              groupPills,
              {
                scale: 0.8,
                opacity: 0,
                duration: 0.45,
                stagger: MOTION.skills.chipStagger,
                ease: MOTION.ease.pop,
                clearProps: 'transform,opacity',
              },
              0.24
            );
          }
        }

        // Education card clip-path reveal + "2024 – 2028" character type-in
        const eduCard = sectionRef.current?.querySelector('.sc-cert-card--edu');
        const eduDates = sectionRef.current?.querySelectorAll('.sc-edu-dates');
        const splitEduDates = eduDates?.length ? new SplitText(eduDates, { type: 'chars' }) : null;

        if (eduCard) {
          const eduTl = gsap.timeline({
            scrollTrigger: {
              trigger: '#certifications',
              start: 'top 84%',
              once: true,
            },
          });

          eduTl.fromTo(
            eduCard,
            { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.4 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              opacity: 1,
              duration: MOTION.duration.slow,
              ease: MOTION.ease.expo,
              clearProps: 'clipPath,opacity',
            }
          );

          if (splitEduDates?.chars?.length) {
            eduTl.from(
              splitEduDates.chars,
              {
                opacity: 0,
                yPercent: 45,
                duration: 0.35,
                stagger: MOTION.education.dateStagger,
                ease: MOTION.ease.out,
                clearProps: 'transform,opacity',
              },
              '-=0.45'
            );
          }
        }

        const onResize = () => {
          const next = track.scrollWidth / 2;
          if (next > 0) {
            singleWidth = next;
            wrapX = gsap.utils.wrap(-singleWidth, 0);
          }
        };
        window.addEventListener('resize', onResize);

        return () => {
          splitMain.revert();
          splitGroupTitles?.revert();
          splitEduDates?.revert();
          clearTimeout(idleTimer);
          gsap.ticker.remove(tick);
          trig.kill();
          window.removeEventListener('resize', onResize);
          gsap.set(track, { clearProps: 'transform' });
        };
      });

      // Desktop-only interactive hovers on grouped skills cards and chips
      mm.add(MOTION.queries.desktop, () => {
        const cards = Array.from(sectionRef.current?.querySelectorAll('.sc-group-card') || []);
        if (!cards.length) return;

        const cleanups = [];

        cards.forEach((card) => {
          const onCardEnter = () => {
            cards.forEach((other) => {
              gsap.to(other, {
                scale: other === card ? 1 : MOTION.skills.cardDimScale,
                opacity: other === card ? 1 : 0.72,
                duration: 0.3,
                ease: MOTION.ease.out,
                overwrite: 'auto',
              });
            });
          };

          const onCardLeave = () => {
            gsap.to(cards, {
              scale: 1,
              opacity: 1,
              duration: 0.32,
              ease: MOTION.ease.out,
              overwrite: 'auto',
            });
          };

          card.addEventListener('mouseenter', onCardEnter);
          card.addEventListener('mouseleave', onCardLeave);
          cleanups.push(() => {
            card.removeEventListener('mouseenter', onCardEnter);
            card.removeEventListener('mouseleave', onCardLeave);
          });

          const pills = Array.from(card.querySelectorAll('.sc-group-pill'));
          pills.forEach((pill) => {
            const onPillEnter = () => {
              pills.forEach((sib) => {
                if (sib === pill) {
                  gsap.to(sib, {
                    y: MOTION.skills.hoverY,
                    scale: MOTION.skills.hoverScale,
                    opacity: 1,
                    duration: 0.24,
                    ease: MOTION.ease.out,
                    overwrite: 'auto',
                  });
                } else {
                  gsap.to(sib, {
                    opacity: MOTION.skills.siblingDim,
                    y: 0,
                    scale: 1,
                    duration: 0.24,
                    ease: MOTION.ease.out,
                    overwrite: 'auto',
                  });
                }
              });
            };

            const onPillLeave = () => {
              gsap.to(pills, {
                y: 0,
                scale: 1,
                opacity: 1,
                duration: 0.26,
                ease: MOTION.ease.out,
                overwrite: 'auto',
              });
            };

            pill.addEventListener('mouseenter', onPillEnter);
            pill.addEventListener('mouseleave', onPillLeave);
            cleanups.push(() => {
              pill.removeEventListener('mouseenter', onPillEnter);
              pill.removeEventListener('mouseleave', onPillLeave);
            });
          });
        });

        return () => {
          cleanups.forEach((fn) => fn());
          gsap.set('.sc-group-card, .sc-group-pill', { clearProps: 'transform,opacity' });
        };
      });

      mm.add(MOTION.queries.reduced, () => {
        gsap.from('.sc-heading, .sc-group-card, .sc-cert-card', {
          opacity: 0,
          duration: MOTION.duration.fast,
          ease: MOTION.ease.gentle,
          clearProps: 'opacity',
          scrollTrigger: { trigger: sectionRef.current, start: 'top 85%', once: true },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      ref={sectionRef}
      id="skills"
      className="sc-section"
      data-skill-count={RENDERED_COUNT === ALL_SKILLS.length ? RENDERED_COUNT : ALL_SKILLS.length}
    >
      {/* Light Band: Skills Marquee */}
      <div className="sc-skills-band topo-bg">
        <div className="section-container sc-top">
          <div>
            <h2 className="sc-heading">
              <span className="sc-heading-main">skills</span>
              <span className="sc-heading-amp">
                <span className="sc-heading-amp-symbol">&amp;</span>
                <span className="sc-heading-main">tools</span>
              </span>
            </h2>
          </div>

          <div className="sc-top-right">
            <p className="sc-desc">
              Full-stack web development across Java, JavaScript, React, Node.js, Spring Boot,
              MongoDB, SQL, and computer vision with YOLOv8 and OpenCV.
            </p>
            <a
              href="#certifications"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget('certifications', 70);
              }}
              className="sc-cta"
              data-magnetic
            >
              <RollingText>view certifications</RollingText>
              <ArrowDown size={16} className="btn-arrow-icon" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="sc-outline-strip" aria-hidden="true">
          <div ref={outlineTrackRef} className="sc-outline-track">
            <span>{OUTLINE_TEXT}</span>
            <span>{OUTLINE_TEXT}</span>
            <span>{OUTLINE_TEXT}</span>
            <span>{OUTLINE_TEXT}</span>
          </div>
        </div>

        <div className="sc-marquee-wrap">
          <Marquee
            items={ROW_ONE_TECH}
            direction={-1}
            speed={54}
            variant="light"
            label="Frontend frameworks and programming languages"
          />
          <Marquee
            items={ROW_TWO_TECH}
            direction={1}
            speed={48}
            variant="dark"
            label="Backend APIs and databases"
          />
          <Marquee
            items={ROW_THREE_TECH}
            direction={-1}
            speed={34}
            variant="outline"
            label="AI computer vision and developer tools"
          />
        </div>

        {/* Grouped Skills Breakdown from src/data/skills.js */}
        <div className="section-container sc-groups-grid" aria-label="Skills by category">
          {SKILL_GROUPS.map(([group, items]) => (
            <div key={group} className="sc-group-card">
              <h3 className="sc-group-title">{group}</h3>
              <div className="sc-group-pills">
                {items.map((item) => (
                  <span key={item} className="sc-group-pill">
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dark Band: Education & Certifications (strictly alternating before Light Socials) */}
      <div id="certifications" className="sc-certs-band">
        <div className="dark-grid-bg" aria-hidden="true" />
        <div className="section-container sc-certs-grid">
          <div className="sc-cert-card sc-cert-card--edu">
            <h3 className="sc-cert-kicker">Education</h3>
            {EDUCATION.map((edu) => (
              <div key={edu.id} className="sc-cert-entry">
                <p className="sc-cert-title">{edu.degree}</p>
                <p className="sc-cert-issuer">{edu.institution}</p>
                <p className="sc-cert-year">
                  <span className="sc-edu-dates">{edu.dates}</span>
                  {edu.cgpa ? (
                    <>
                      {' · CGPA: '}
                      <span
                        className="sc-cgpa-num"
                        data-count-target={edu.cgpa}
                        data-count-decimals="2"
                        data-count-snap={MOTION.education.cgpaSnap}
                      >
                        {edu.cgpa}
                      </span>
                    </>
                  ) : (
                    ''
                  )}
                </p>
              </div>
            ))}
          </div>

          <div className="sc-cert-card sc-cert-card--certs">
            <h3 className="sc-cert-kicker">Certifications</h3>
            <div className="sc-cert-list">
              {CERTIFICATIONS.map((cert) => (
                <div key={cert.id} className="sc-cert-entry">
                  <p className="sc-cert-title">{cert.name}</p>
                  <p className="sc-cert-issuer">
                    {cert.issuer}
                    {cert.date ? ` · ${cert.date}` : ''}
                  </p>
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="sc-cert-link"
                    >
                      <RollingText>Credential</RollingText>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
