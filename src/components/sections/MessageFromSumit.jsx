import { useRef } from 'react';
import MediaSlot from '../ui/MediaSlot';
import Signature from '../ui/Signature';
import { FEATURED_PROJECTS } from '../../data/projects';
import { EXPERIENCE } from '../../data/experience';
import { CERTIFICATIONS } from '../../data/certifications';
import { PROFILE } from '../../data/profile';
import { gsap, useGSAP, SplitText, MOTION, scrollToTarget, isFxForced, shouldReduceMotion } from '../../config/motion';
import { onHeroNextPanelReveal } from '../../config/heroSnap';
import { useMagnetic } from '../../hooks/useMagnetic';
import RollingText from '../ui/RollingText';

const BIO_TERMS_REGEX = /(React|Node\.js|YOLOv8|OpenCV|internship)/g;

function renderHighlightedSummary(summary) {
  return summary.split(BIO_TERMS_REGEX).map((part, idx) =>
    idx % 2 === 1 ? (
      <span key={`${part}-${idx}`} className="mfs-bio-term">
        {part}
      </span>
    ) : (
      part
    )
  );
}

const ROW_ONE_CARDS = FEATURED_PROJECTS.slice(0, 4).map((p, idx) => ({
  caption: [p.title, p.year].filter(Boolean).join(', '),
  subcaption: p.category,
  aspectRatio: '4 / 5',
  tone: ['forest', 'meadow', 'sunset', 'night'][idx % 4],
  badge: p.num,
}));

const ROW_TWO_CARDS = [
  ...EXPERIENCE.slice(0, 2).map((e, idx) => ({
    caption: e.company,
    subcaption: [e.role, e.location].filter(Boolean).join(' · '),
    aspectRatio: '4 / 3',
    tone: idx === 0 ? 'forest' : 'sunset',
    badge: e.type,
  })),
  ...CERTIFICATIONS.slice(0, 2).map((c, idx) => ({
    caption: c.issuer,
    subcaption: c.name,
    aspectRatio: '4 / 3',
    tone: idx === 0 ? 'meadow' : 'twilight',
    badge: 'Cert',
  })),
];

export default function MessageFromSumit() {
  const sectionRef = useRef(null);

  useMagnetic(sectionRef, '[data-magnetic]');

  useGSAP(
    () => {
      const fxForced = isFxForced();
      const allowQuery = fxForced ? '(min-width: 0px)' : MOTION.queries.allowMotion;
      const mm = gsap.matchMedia();

      let splitStatement = null;
      let statementWordsTween = null;

      const unsubHeroReveal = onHeroNextPanelReveal(() => {
        if (shouldReduceMotion()) return;
        const stmt = sectionRef.current?.querySelector('.mfs-statement');
        if (!stmt) return;
        if (splitStatement?.lines?.length) {
          statementWordsTween?.scrollTrigger?.kill();
          statementWordsTween?.kill();
          gsap.set(splitStatement.words, { opacity: 1 });
          gsap.fromTo(
            splitStatement.lines,
            { yPercent: 110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.72,
              stagger: MOTION.stagger.lines,
              ease: MOTION.ease.expo,
              clearProps: 'transform,opacity',
            }
          );
        }
      });

      mm.add(allowQuery, () => {
        // Statement SplitText lines + words
        splitStatement = new SplitText('.mfs-statement', { type: 'lines,words', mask: 'lines' });
        statementWordsTween = gsap.fromTo(
          splitStatement.words,
          { opacity: 0.15 },
          {
            opacity: 1,
            stagger: 0.08,
            ease: MOTION.ease.scrub,
            scrollTrigger: {
              trigger: '.mfs-statement',
              start: 'top 82%',
              end: 'bottom 45%',
              scrub: true,
            },
          }
        );

        gsap.from('.accent-word', {
          '--underline-scale': 0,
          duration: 0.85,
          stagger: 0.14,
          ease: MOTION.ease.expo,
          scrollTrigger: {
            trigger: '.mfs-statement',
            start: 'top 65%',
            once: true,
          },
        });

        // Pull-quote masked line reveal + signature draw
        const splitQuote = new SplitText('.mfs-pullquote', { type: 'lines', mask: 'lines' });
        gsap.from(splitQuote.lines, {
          yPercent: 110,
          duration: MOTION.duration.base,
          stagger: MOTION.stagger.lines,
          ease: MOTION.ease.expo,
          clearProps: 'transform',
          scrollTrigger: {
            trigger: '.mfs-quote-block',
            start: 'top 82%',
            once: true,
          },
        });

        // Captioned cards: clip-path reveal + inner scale 1.25 -> 1 + caption fade after card
        const allCards = Array.from(
          sectionRef.current?.querySelectorAll('.mfs-row-one-card, .mfs-row-two-card') || []
        );
        allCards.forEach((card, idx) => {
          const box = card.querySelector('.media-slot-box');
          const caption = card.querySelector('.media-slot-caption');
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: card,
              start: 'top 86%',
              once: true,
            },
          });
          if (box) {
            tl.fromTo(
              box,
              { clipPath: 'inset(100% 0% 0% 0%)' },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                duration: MOTION.duration.base,
                delay: (idx % 4) * 0.06,
                ease: MOTION.ease.expo,
                clearProps: 'clipPath',
              },
              0
            ).fromTo(
              box,
              { scale: 1.25 },
              {
                scale: 1,
                duration: MOTION.duration.slow,
                ease: MOTION.ease.expo,
                clearProps: 'transform',
              },
              0
            );
          }
          if (caption) {
            tl.from(
              caption,
              {
                y: 12,
                opacity: 0,
                duration: 0.55,
                ease: MOTION.ease.out,
                clearProps: 'transform,opacity',
              },
              '-=0.45'
            );
          }
        });

        // Bio word-by-word opacity scrub (0.15 -> 1) + key-term accent underline draw
        const splitBio = new SplitText('.mfs-bio', { type: 'words' });
        const bioTerms = Array.from(sectionRef.current?.querySelectorAll('.mfs-bio-term') || []);
        gsap.set(bioTerms, { '--term-underline': 0 });

        let underlined = false;
        gsap.fromTo(
          splitBio.words,
          { opacity: 0.15 },
          {
            opacity: 1,
            stagger: 0.04,
            ease: MOTION.ease.scrub,
            scrollTrigger: {
              trigger: '.mfs-bio',
              start: 'top 86%',
              end: 'top 46%',
              scrub: true,
              onUpdate: (self) => {
                if (self.progress >= 0.72 && !underlined) {
                  underlined = true;
                  gsap.to(bioTerms, {
                    '--term-underline': 1,
                    duration: 0.45,
                    stagger: 0.06,
                    ease: MOTION.ease.out,
                    overwrite: 'auto',
                  });
                } else if (self.progress < 0.72 && underlined) {
                  underlined = false;
                  gsap.to(bioTerms, {
                    '--term-underline': 0,
                    duration: 0.25,
                    ease: MOTION.ease.out,
                    overwrite: 'auto',
                  });
                }
              },
            },
          }
        );

        gsap.fromTo(
          '.mfs-badge .hero-badge-pulse',
          { scale: 1, opacity: 1 },
          {
            scale: MOTION.badge.pulseScale,
            opacity: 0,
            duration: MOTION.badge.pulseDuration,
            repeat: -1,
            ease: 'power1.out',
          }
        );

        return () => {
          splitStatement.revert();
          splitQuote.revert();
          splitBio.revert();
        };
      });

      // Desktop-only: Row 1 scrubs left (pinned) + Row 2 scrubs right (opposite) with alternating y offsets
      mm.add(MOTION.queries.desktop, () => {
        const pinWrap = sectionRef.current?.querySelector('.mfs-pin-wrap');
        const track = sectionRef.current?.querySelector('.mfs-row-one-track');
        if (!pinWrap || !track) return;

        const getScrollDistance = () => Math.max(0, track.scrollWidth - window.innerWidth + 120);

        const scrollTween = gsap.to(track, {
          x: () => -getScrollDistance(),
          ease: MOTION.ease.scrub,
          scrollTrigger: {
            trigger: pinWrap,
            pin: true,
            scrub: 1,
            start: 'center center',
            end: () => `+=${Math.max(200, getScrollDistance())}`,
            invalidateOnRefresh: true,
          },
        });

        gsap.utils.toArray('.mfs-row-one-card').forEach((card, idx) => {
          const offset = idx % 2 === 0 ? -24 : 24;
          gsap.fromTo(
            card,
            { y: offset },
            {
              y: -offset,
              ease: MOTION.ease.scrub,
              scrollTrigger: {
                trigger: card,
                containerAnimation: scrollTween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            }
          );
        });

        gsap.fromTo(
          '.mfs-row-two',
          { xPercent: -4 },
          {
            xPercent: 4,
            ease: MOTION.ease.scrub,
            scrollTrigger: {
              trigger: '.mfs-row-two',
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );

        gsap.utils.toArray('.mfs-row-two-card').forEach((card, idx) => {
          const offset = idx % 2 === 0 ? -18 : 18;
          gsap.fromTo(
            card,
            { y: offset },
            {
              y: -offset,
              ease: MOTION.ease.scrub,
              scrollTrigger: {
                trigger: '.mfs-row-two',
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        });
        return () => {
          statementWordsTween?.scrollTrigger?.kill();
          statementWordsTween?.kill();
          splitStatement?.revert();
        };
      });

      if (!fxForced) {
        mm.add(MOTION.queries.reduced, () => {
          unsubHeroReveal();
          gsap.from(sectionRef.current?.querySelectorAll('.mfs-statement, .mfs-pullquote, .mfs-bio'), {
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
      }

      return () => {
        unsubHeroReveal();
      };
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} id="about" className="mfs-section">
      <div className="section-container">
        <p className="section-kicker">Message from Sumit</p>
        <h2 className="mfs-statement">
          Building <span className="accent-word">fast</span>,{' '}
          <span className="accent-word">beautiful</span> web products and shipping them to{' '}
          <span className="accent-word">real clients</span>.
        </h2>
      </div>

      {/* Row 1: Horizontal Pinned Strip */}
      <div className="mfs-pin-wrap">
        <div className="mfs-row-one-track">
          {ROW_ONE_CARDS.map((card, i) => (
            <div key={i} className="mfs-row-one-card">
              <MediaSlot
                caption={card.caption}
                subcaption={card.subcaption}
                aspectRatio={card.aspectRatio}
                tone={card.tone}
                badge={card.badge}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Pull-quote + signature + personal bio + Row 2 */}
      <div className="section-container mfs-story-block">
        <div className="mfs-quote-block">
          <blockquote className="mfs-pullquote">
            &ldquo;Somewhere between writing code and building products, I found that I enjoy
            creating things that people can actually experience.&rdquo;
          </blockquote>
          <div className="mfs-quote-sig">
            <Signature
              size="5rem"
              color="var(--color-accent)"
              animateOn="scroll"
              rotateStart={-12}
              rotateEnd={-8}
            />
          </div>
        </div>

        <p className="mfs-bio">{renderHighlightedSummary(PROFILE.summary)}</p>

        <div>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              scrollToTarget('contact');
            }}
            className="hero-badge mfs-badge"
            data-magnetic
          >
            <span className="hero-badge-dot" aria-hidden="true">
              <span className="hero-badge-pulse" />
            </span>
            <RollingText>{PROFILE.badge}</RollingText>
          </a>
        </div>

        <div className="mfs-row-two">
          {ROW_TWO_CARDS.map((card, i) => (
            <div key={i} className="mfs-row-two-card">
              <MediaSlot
                caption={card.caption}
                subcaption={card.subcaption}
                aspectRatio={card.aspectRatio}
                tone={card.tone}
                badge={card.badge}
                showCaption={false}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
