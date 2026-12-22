import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowUpRight, ExternalLink } from 'lucide-react';
import MediaSlot from '../ui/MediaSlot';
import TransitionLink from '../ui/TransitionLink';
import RollingText from '../ui/RollingText';
import { FEATURED_PROJECTS } from '../../data/projects';
import { SOCIAL_LINKS } from '../../config/links';
import { gsap, useGSAP, MOTION, scrollToTarget } from '../../config/motion';
import { useSplitText } from '../../hooks/useSplitText';
import { useTilt } from '../../hooks/useTilt';
import { useMagnetic } from '../../hooks/useMagnetic';

const CARD_TONES = {
  'yuva-b2b-supplies': 'meadow',
  'kevin-sports': 'sunset',
  'chitti-4-0': 'lime',
  figureverse: 'twilight',
  'sai-saran-sports': 'forest',
};

const CARDS = FEATURED_PROJECTS.slice(0, 5);

export default function ProjectsHallOfFame() {
  const sectionRef = useRef(null);
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const progressFillRef = useRef(null);
  const rollNumRef = useRef(null);
  const scrollCueRef = useRef(null);
  const pinTriggerRef = useRef(null);
  const prevIdxRef = useRef(0);

  const [flippedId, setFlippedId] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [displayNum, setDisplayNum] = useState('01');
  const [isCarouselMode, setIsCarouselMode] = useState(() =>
    typeof window !== 'undefined'
      ? window.innerWidth < 768 || window.matchMedia(MOTION.queries.reduced).matches
      : false
  );

  useSplitText(sectionRef, '.hof-heading', { start: 'top 85%' });
  useTilt(sectionRef, '.hof-card', {
    innerSelector: '.hof-card-inner',
    maxTilt: MOTION.distances.tiltMax,
  });
  useMagnetic(sectionRef, '[data-magnetic]');

  useEffect(() => {
    const rm = window.matchMedia(MOTION.queries.reduced);
    const updateMode = () => {
      setIsCarouselMode(window.innerWidth < 768 || rm.matches);
    };
    updateMode();
    window.addEventListener('resize', updateMode);
    rm.addEventListener('change', updateMode);
    return () => {
      window.removeEventListener('resize', updateMode);
      rm.removeEventListener('change', updateMode);
    };
  }, []);

  // Rolling counter transition whenever activeIndex changes
  useEffect(() => {
    const nextLabel = `0${activeIndex + 1}`;
    const el = rollNumRef.current;
    const isReduced = window.matchMedia(MOTION.queries.reduced).matches;

    if (!el || isReduced || prevIdxRef.current === activeIndex) {
      prevIdxRef.current = activeIndex;
      setDisplayNum(nextLabel);
      return;
    }

    const dir = activeIndex > prevIdxRef.current ? 1 : -1;
    prevIdxRef.current = activeIndex;

    const tween = gsap.to(el, {
      yPercent: dir * -105,
      opacity: 0,
      duration: MOTION.projects.counterRollDuration * 0.45,
      ease: MOTION.ease.out,
      onComplete: () => {
        setDisplayNum(nextLabel);
        gsap.fromTo(
          el,
          { yPercent: dir * 105, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: MOTION.projects.counterRollDuration * 0.55,
            ease: MOTION.ease.out,
            clearProps: 'transform,opacity',
          }
        );
      },
    });

    return () => tween.kill();
  }, [activeIndex]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Desktop & Tablet (>= 768px, motion allowed): Pinned 5-card horizontal track
      mm.add(`(min-width: 768px) and ${MOTION.queries.allowMotion}`, () => {
        const section = sectionRef.current;
        const track = trackRef.current;
        const viewport = viewportRef.current;
        if (!section || !track || !viewport) return;

        const cards = Array.from(track.querySelectorAll('.hof-card'));
        const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const skewTo = gsap.quickTo(track, 'skewX', { duration: 0.35, ease: MOTION.ease.out });
        let skewReset = null;
        let cueHidden = false;

        // First entrance stagger
        gsap.from(cards, {
          y: 36,
          opacity: 0,
          duration: MOTION.duration.base,
          stagger: MOTION.stagger.items,
          ease: MOTION.ease.out,
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            once: true,
          },
        });

        const hTween = gsap.to(track, {
          x: () => -getDistance(),
          ease: 'none',
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: () => `+=${Math.max(400, getDistance())}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              if (progressFillRef.current) {
                gsap.set(progressFillRef.current, { scaleX: p });
              }

              const nextIdx = Math.min(CARDS.length - 1, Math.round(p * (CARDS.length - 1)));
              setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));

              cards.forEach((card, idx) => {
                const isActive = idx === nextIdx;
                gsap.to(card, {
                  scale: isActive ? 1.03 : 0.97,
                  opacity: isActive ? 1 : 0.72,
                  duration: 0.32,
                  ease: MOTION.ease.out,
                  overwrite: 'auto',
                });
              });

              const vel = self.getVelocity();
              skewTo(gsap.utils.clamp(-MOTION.projects.skewMax, MOTION.projects.skewMax, vel / 450));
              clearTimeout(skewReset);
              skewReset = setTimeout(() => skewTo(0), 150);

              if (!cueHidden && p > 0.04 && scrollCueRef.current) {
                cueHidden = true;
                gsap.to(scrollCueRef.current, { opacity: 0, duration: 0.3, overwrite: 'auto' });
              } else if (cueHidden && p <= 0.02 && scrollCueRef.current) {
                cueHidden = false;
                gsap.to(scrollCueRef.current, { opacity: 0.78, duration: 0.3, overwrite: 'auto' });
              }
            },
          },
        });

        pinTriggerRef.current = hTween.scrollTrigger;

        return () => {
          clearTimeout(skewReset);
          pinTriggerRef.current = null;
          hTween.scrollTrigger?.kill();
          gsap.set(track, { clearProps: 'transform' });
          gsap.set(cards, { clearProps: 'transform,opacity' });
        };
      });

      mm.add(MOTION.queries.reduced, () => {
        gsap.from('.hof-card', {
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

  const jumpToCard = (idx) => {
    const clamped = Math.max(0, Math.min(CARDS.length - 1, idx));
    if (isCarouselMode) {
      const viewport = viewportRef.current;
      const cards = trackRef.current?.querySelectorAll('.hof-card');
      const card = cards?.[clamped];
      if (viewport && card) {
        const left = card.offsetLeft - Math.max(0, (viewport.clientWidth - card.clientWidth) / 2);
        viewport.scrollTo({
          left,
          behavior: window.matchMedia(MOTION.queries.reduced).matches ? 'auto' : 'smooth',
        });
      }
      setActiveIndex(clamped);
      return;
    }

    const trig = pinTriggerRef.current;
    if (!trig) return;
    const targetY = trig.start + (clamped / (CARDS.length - 1)) * (trig.end - trig.start);
    scrollToTarget(targetY);
  };

  const handleCarouselScroll = () => {
    if (!isCarouselMode) return;
    const viewport = viewportRef.current;
    const track = trackRef.current;
    if (!viewport || !track) return;

    const maxScroll = Math.max(1, viewport.scrollWidth - viewport.clientWidth);
    const p = Math.min(1, Math.max(0, viewport.scrollLeft / maxScroll));
    if (progressFillRef.current) {
      gsap.set(progressFillRef.current, { scaleX: p });
    }
    const nextIdx = Math.min(CARDS.length - 1, Math.round(p * (CARDS.length - 1)));
    setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      jumpToCard(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      jumpToCard(activeIndex - 1);
    }
  };

  const handleCardTap = (e, id) => {
    if (!isCarouselMode) return;
    if (e.target.closest('a, button')) return;
    setFlippedId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="hof-section"
      aria-label="Featured projects showcase"
      tabIndex={-1}
      onKeyDown={handleKeyDown}
    >
      <div className="section-container hof-header">
        <div>
          <p className="section-kicker" style={{ color: 'var(--color-accent)' }}>
            Projects · 01 — 05
          </p>
          <h2 className="hof-heading">Hall of Fame</h2>
        </div>

        <div className="hof-header-right">
          <p className="hof-intro">
            Featured client storefronts, MERN platforms, and IoT + vision builds from GitHub.
          </p>
          <a
            href={SOCIAL_LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            className="hof-github-cta"
            data-magnetic
          >
            <RollingText>See more on GitHub</RollingText>
            <ArrowUpRight size={18} className="btn-arrow-icon" aria-hidden="true" />
          </a>
        </div>
      </div>

      {/* Horizontal Showcase Track (Pinned >=768px | Swipe Carousel <768px or Reduced Motion) */}
      <div
        ref={viewportRef}
        className={`hof-track-viewport ${isCarouselMode ? 'is-carousel' : ''}`}
        onScroll={handleCarouselScroll}
      >
        <div ref={trackRef} className="hof-track">
          {CARDS.map((item) => {
            const isFlipped = flippedId === item.id;
            const detailPath = `/projects/${item.id}`;

            return (
              <article
                key={item.id}
                className={`hof-card ${isFlipped ? 'is-flipped' : ''}`}
                onClick={(e) => handleCardTap(e, item.id)}
              >
                <div className="card-glare" aria-hidden="true" />
                <div className="hof-card-inner">
                  <div className="hof-card-front">
                    <TransitionLink
                      to={detailPath}
                      projectId={item.id}
                      flipFromClosest=".hof-card"
                      className="hof-card-media-link"
                      aria-label={`View ${item.title} details`}
                    >
                      <MediaSlot
                        aspectRatio="4 / 5"
                        tone={CARD_TONES[item.id] || 'forest'}
                        badge={item.num}
                        caption={item.title}
                        subcaption={item.category}
                        showCaption={false}
                        className="hof-media"
                      />
                    </TransitionLink>
                    <div className="hof-card-footer">
                      <h3 className="hof-card-title">{item.title}</h3>
                      {(isCarouselMode || item.year) && (
                        <span className="hof-card-year">
                          {isCarouselMode ? 'Tap' : item.year}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="hof-card-hover">
                    <div className="hof-hover-top">
                      <span className="hof-hover-num">{item.num}</span>
                      {item.year && <span className="hof-hover-role">{item.year}</span>}
                    </div>
                    <div className="hof-hover-mid">
                      <h3 className="hof-hover-title">{item.title}</h3>
                      <p className="hof-hover-summary">{item.summary}</p>
                      <div className="hof-hover-tags">
                        {item.tech.map((t) => (
                          <span key={t} className="hof-hover-tag">
                            {t}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="hof-hover-actions">
                      <TransitionLink
                        to={detailPath}
                        projectId={item.id}
                        flipFromClosest=".hof-card"
                        className="hof-hover-cta"
                      >
                        <RollingText>View project</RollingText>
                        <ArrowRight size={15} className="btn-arrow-icon" aria-hidden="true" />
                      </TransitionLink>
                      <div className="hof-hover-links">
                        {item.liveUrl && (
                          <a
                            href={item.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hof-hover-btn"
                          >
                            Live <ExternalLink size={13} aria-hidden="true" />
                          </a>
                        )}
                        {item.repoUrl && (
                          <a
                            href={item.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hof-hover-btn"
                          >
                            Code <ArrowUpRight size={13} aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* Bottom Counter ("01 / 05"), Progress Track, and Clickable Dots */}
      <div className="section-container hof-controls">
        <div className="hof-counter" aria-live="polite" aria-label={`Project ${activeIndex + 1} of 5`}>
          <span className="hof-counter-roll-box">
            <span ref={rollNumRef} className="hof-counter-roll-num">
              {displayNum}
            </span>
          </span>
          <span className="hof-counter-sep">/</span>
          <span className="hof-counter-total">05</span>
        </div>

        <div className="hof-progress-bar" aria-hidden="true">
          <div ref={progressFillRef} className="hof-progress-fill" />
        </div>

        <div className="hof-controls-right">
          <div className="hof-dots" role="tablist" aria-label="Select featured project">
            {CARDS.map((card, idx) => {
              const isActive = idx === activeIndex;
              return (
                <button
                  key={card.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-label={`Jump to ${card.title}`}
                  onClick={() => jumpToCard(idx)}
                  className={`hof-dot-btn ${isActive ? 'is-active' : ''}`}
                />
              );
            })}
          </div>
          {!isCarouselMode && (
            <span ref={scrollCueRef} className="hof-scroll-cue" aria-hidden="true">
              Scroll →
            </span>
          )}
        </div>
      </div>
    </section>
  );
}
