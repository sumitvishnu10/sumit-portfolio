import { useRef } from 'react';
import { ArrowUpRight, ExternalLink } from 'lucide-react';
import MediaSlot from '../ui/MediaSlot';
import { EXPERIENCE } from '../../data/experience';
import { FEATURED_PROJECTS } from '../../data/projects';
import { SOCIAL_LINKS } from '../../config/links';
import { gsap, useGSAP, ScrollTrigger, SplitText, MOTION } from '../../config/motion';
import { useSplitText } from '../../hooks/useSplitText';
import { useMagnetic } from '../../hooks/useMagnetic';
import RollingText from '../ui/RollingText';

const COLLAGE_LAYOUT = [
  { aspectRatio: '4 / 5', tone: 'meadow', flyX: -80, flyY: -40, rot: -4, floatDur: 3.4 },
  { aspectRatio: '1 / 1', tone: 'lime', flyX: 80, flyY: -60, rot: 3.5, floatDur: 4.1 },
  { aspectRatio: '4 / 5', tone: 'sunset', flyX: -70, flyY: 55, rot: -4.5, floatDur: 3.8 },
  { aspectRatio: '3 / 4', tone: 'twilight', flyX: 80, flyY: 45, rot: 4, floatDur: 4.5 },
  { aspectRatio: '1 / 1', tone: 'forest', flyX: 0, flyY: 80, rot: -2.5, floatDur: 3.6 },
];

const COLLAGE_SLOTS = FEATURED_PROJECTS.slice(0, 5).map((project, index) => {
  const layout = COLLAGE_LAYOUT[index] || COLLAGE_LAYOUT[0];
  return {
    caption: project.title,
    subcaption: project.category,
    badge: `0${index + 1}`,
    ...layout,
  };
});

export default function FeatureBanner() {
  const sectionRef = useRef(null);

  useSplitText(sectionRef, '.fb-heading', { start: 'top 85%' });
  useMagnetic(sectionRef, '[data-magnetic]');

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        gsap.from('.fb-desc, .fb-cta', {
          y: 22,
          opacity: 0,
          duration: MOTION.duration.base,
          stagger: 0.08,
          ease: MOTION.ease.out,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: '.fb-copy',
            start: 'top 80%',
            once: true,
          },
        });

        gsap.fromTo(
          '.dark-grid-bg',
          { opacity: 0 },
          {
            opacity: 0.2,
            ease: MOTION.ease.scrub,
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 80%',
              end: 'top 25%',
              scrub: true,
            },
          }
        );

        const collageItems = Array.from(sectionRef.current?.querySelectorAll('.fb-collage-item') || []);
        collageItems.forEach((item, idx) => {
          const spec = COLLAGE_SLOTS[idx];
          gsap.fromTo(
            item,
            {
              x: spec?.flyX ?? 0,
              y: spec?.flyY ?? 60,
              rotation: (spec?.rot ?? 0) * 1.8,
              opacity: 0,
            },
            {
              x: 0,
              y: 0,
              rotation: spec?.rot ?? 0,
              opacity: 1,
              duration: MOTION.duration.base,
              delay: idx * 0.07,
              ease: MOTION.ease.out,
              clearProps: 'x,y,opacity',
              scrollTrigger: {
                trigger: '.fb-collage',
                start: 'top 82%',
                once: true,
              },
            }
          );

          if (window.matchMedia(MOTION.queries.desktop).matches) {
            gsap.to(item.querySelector('.fb-collage-parallax'), {
              y: idx % 2 === 0 ? -12 : 12,
              duration: spec?.floatDur || 3.8,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
              delay: idx * 0.2,
            });
          }
        });

        // Experience Timeline: vertical scrub line + dot scale glow + staggered entry reveals
        const expList = sectionRef.current?.querySelector('.fb-exp-list');
        const railFill = sectionRef.current?.querySelector('.fb-exp-rail-fill');
        const expItems = Array.from(sectionRef.current?.querySelectorAll('.fb-exp-item') || []);
        const isDesktop = window.matchMedia(MOTION.queries.desktop).matches;

        if (expList && railFill) {
          gsap.fromTo(
            railFill,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: MOTION.ease.scrub,
              scrollTrigger: {
                trigger: expList,
                start: 'top 72%',
                end: 'bottom 58%',
                scrub: true,
              },
            }
          );
        }

        const splitInstances = [];
        const focusTriggers = [];

        expItems.forEach((item, idx) => {
          const dot = item.querySelector('.fb-exp-dot');
          const heads = item.querySelectorAll('.fb-exp-company, .fb-exp-role');
          const bullets = item.querySelectorAll('.fb-exp-bullets li');
          const chips = item.querySelectorAll('.fb-exp-chip');
          const splitHeads = heads.length ? new SplitText(heads, { type: 'lines', mask: 'lines' }) : null;
          if (splitHeads) splitInstances.push(splitHeads);

          const entryTl = gsap.timeline({
            scrollTrigger: {
              trigger: item,
              start: 'top 84%',
              once: true,
            },
          });

          entryTl.from(item, {
            x: isDesktop ? (idx % 2 === 0 ? -MOTION.experience.entrySlideX : MOTION.experience.entrySlideX) : 0,
            y: isDesktop ? 0 : MOTION.experience.entrySlideY,
            opacity: 0,
            duration: MOTION.duration.base,
            ease: MOTION.ease.out,
            clearProps: 'x,y,opacity',
          });

          if (splitHeads?.lines?.length) {
            entryTl.from(
              splitHeads.lines,
              {
                yPercent: 110,
                duration: MOTION.duration.base,
                stagger: 0.05,
                ease: MOTION.ease.expo,
                clearProps: 'transform',
              },
              0.08
            );
          }

          if (bullets.length) {
            entryTl.from(
              bullets,
              {
                y: 14,
                opacity: 0,
                duration: 0.55,
                stagger: MOTION.experience.bulletStagger,
                ease: MOTION.ease.out,
                clearProps: 'transform,opacity',
              },
              '-=0.55'
            );
          }

          if (chips.length) {
            entryTl.from(
              chips,
              {
                scale: 0.8,
                opacity: 0,
                duration: 0.4,
                stagger: MOTION.experience.chipStagger,
                ease: MOTION.ease.pop,
                clearProps: 'transform,opacity',
              },
              '-=0.3'
            );
          }

          if (dot) {
            focusTriggers.push(
              ScrollTrigger.create({
                trigger: item,
                start: 'top 62%',
                end: 'bottom 38%',
                onEnter: () => {
                  dot.classList.add('is-active');
                  gsap.fromTo(
                    dot,
                    { scale: 0.7 },
                    { scale: 1.2, duration: 0.35, ease: MOTION.ease.pop, overwrite: 'auto' }
                  );
                  if (isDesktop) {
                    expItems.forEach((other) => {
                      gsap.to(other, {
                        opacity: other === item ? 1 : MOTION.experience.inactiveOpacity,
                        duration: 0.35,
                        ease: MOTION.ease.out,
                        overwrite: 'auto',
                      });
                    });
                  }
                },
                onEnterBack: () => {
                  dot.classList.add('is-active');
                  gsap.to(dot, { scale: 1.2, duration: 0.35, ease: MOTION.ease.pop, overwrite: 'auto' });
                  if (isDesktop) {
                    expItems.forEach((other) => {
                      gsap.to(other, {
                        opacity: other === item ? 1 : MOTION.experience.inactiveOpacity,
                        duration: 0.35,
                        ease: MOTION.ease.out,
                        overwrite: 'auto',
                      });
                    });
                  }
                },
                onLeave: () => {
                  dot.classList.remove('is-active');
                  gsap.to(dot, { scale: 1, duration: 0.25, overwrite: 'auto' });
                },
                onLeaveBack: () => {
                  dot.classList.remove('is-active');
                  gsap.to(dot, { scale: 1, duration: 0.25, overwrite: 'auto' });
                  if (isDesktop && idx === 0) {
                    gsap.to(expItems, { opacity: 1, duration: 0.3, overwrite: 'auto' });
                  }
                },
              })
            );
          }
        });

        // Subtle desktop hover bullet expansion + restore when leaving list
        const hoverCleanups = [];
        if (isDesktop && expList) {
          const onListLeave = () => {
            gsap.to(expItems, { opacity: 1, duration: 0.35, ease: MOTION.ease.out, overwrite: 'auto' });
          };
          expList.addEventListener('mouseleave', onListLeave);
          hoverCleanups.push(() => expList.removeEventListener('mouseleave', onListLeave));

          expItems.forEach((item) => {
            const wrap = item.querySelector('.fb-exp-bullets-wrap');
            const list = item.querySelector('.fb-exp-bullets');
            if (!wrap || !list) return;

            const onEnter = () => {
              gsap.to(item, { opacity: 1, duration: 0.28, overwrite: 'auto' });
              const currentH = wrap.getBoundingClientRect().height;
              gsap.set(list, { paddingTop: 4, paddingBottom: 6 });
              gsap.fromTo(
                wrap,
                { height: currentH },
                { height: 'auto', duration: 0.35, ease: MOTION.ease.out, overwrite: 'auto' }
              );
            };
            const onLeave = () => {
              const currentH = wrap.getBoundingClientRect().height;
              gsap.set(list, { paddingTop: 0, paddingBottom: 0 });
              gsap.fromTo(
                wrap,
                { height: currentH },
                { height: 'auto', duration: 0.3, ease: MOTION.ease.out, overwrite: 'auto' }
              );
            };

            item.addEventListener('mouseenter', onEnter);
            item.addEventListener('mouseleave', onLeave);
            hoverCleanups.push(() => {
              item.removeEventListener('mouseenter', onEnter);
              item.removeEventListener('mouseleave', onLeave);
              gsap.set(list, { clearProps: 'paddingTop,paddingBottom' });
              gsap.set(wrap, { clearProps: 'height' });
            });
          });
        }

        return () => {
          focusTriggers.forEach((t) => t.kill());
          hoverCleanups.forEach((fn) => fn());
          splitInstances.forEach((s) => s.revert());
          gsap.set(expItems, { clearProps: 'opacity,transform' });
        };
      });

      mm.add(MOTION.queries.reduced, () => {
        gsap.from('.fb-copy, .fb-exp-item, .fb-collage-item', {
          opacity: 0,
          duration: MOTION.duration.fast,
          ease: MOTION.ease.gentle,
          clearProps: 'opacity',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 85%',
            once: true,
          },
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} id="experience" className="fb-section">
      <div className="dark-grid-bg" aria-hidden="true" />
      <div className="section-container fb-layout">
        <div className="fb-copy">
          <p className="section-kicker" style={{ color: 'var(--color-accent)' }}>
            Experience &amp; Freelance Work
          </p>
          <h2 className="fb-heading">Experience &amp; Client Delivery.</h2>
          <p className="fb-desc">
            Delivering responsive freelance websites with React and GSAP alongside hands-on
            data science internship work in Python.
          </p>

          <a
            href={SOCIAL_LINKS.resume}
            target="_blank"
            rel="noopener noreferrer"
            className="fb-cta"
            data-magnetic
          >
            <RollingText>View Full Resume</RollingText>
            <ArrowUpRight size={17} className="btn-arrow-icon" aria-hidden="true" />
          </a>

          <div className="fb-exp-list">
            <div className="fb-exp-rail" aria-hidden="true">
              <div className="fb-exp-rail-fill" />
            </div>
            {EXPERIENCE.map((exp, idx) => {
              const datesLabel = exp.start
                ? `${exp.start}${exp.end ? ` – ${exp.end}` : ''}`
                : null;
              const metaLine = [exp.role, datesLabel, exp.location].filter(Boolean).join(' · ');

              return (
                <article key={exp.id} className="fb-exp-item">
                  <span className="fb-exp-dot" aria-hidden="true" />
                  <span className="fb-exp-index">0{idx + 1}</span>
                  <div>
                    <div className="fb-exp-head">
                      <h3 className="fb-exp-company">{exp.company}</h3>
                      <span className="fb-exp-type">{exp.type}</span>
                    </div>
                    {metaLine && <p className="fb-exp-role">{metaLine}</p>}
                    <div className="fb-exp-bullets-wrap">
                      <ul className="fb-exp-bullets">
                        {exp.bullets.map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="fb-exp-foot">
                      <div className="fb-exp-tech">
                        {exp.tech.map((t) => (
                          <span key={t} className="fb-exp-chip">
                            {t}
                          </span>
                        ))}
                      </div>
                      {exp.liveUrl && (
                        <a
                          href={exp.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="fb-exp-live"
                        >
                          <RollingText>Live Site</RollingText>
                          <ExternalLink size={12} aria-hidden="true" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        <div className="fb-collage" aria-label="Experience visual collage">
          {COLLAGE_SLOTS.map((slot, i) => (
            <div
              key={i}
              className={`fb-collage-item fb-collage-item--${i + 1}`}
              style={{ transform: `rotate(${slot.rot}deg)` }}
            >
              <div className="fb-collage-parallax">
                <MediaSlot
                  caption={slot.caption}
                  subcaption={slot.subcaption}
                  aspectRatio={slot.aspectRatio}
                  tone={slot.tone}
                  badge={slot.badge}
                  accentOutline={i === 1}
                  showCaption={false}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
