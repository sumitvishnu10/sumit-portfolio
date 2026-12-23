import {
  gsap,
  useGSAP,
  SplitText,
  MOTION,
  THEME_TOKENS,
  getQuery,
} from '../../config/motion';

/**
 * Step 2 — Message / Statement section:
 * - Pinned for ~1.6 viewports on both desktop and mobile (disabled only under reduced motion).
 * - Statement split into words: scrubbed opacity 0.18 -> 1 word-by-word; accent words
 *   (fast, beautiful, real clients) shift var(--muted) -> var(--accent) + underline scaleX 0->1.
 * - Scrubbed background & text color dark -> grey -> light while pinned.
 * - Two giant opposite-direction marquee bands driven by scrub + scroll velocity.
 * - Signature SVG clip-path wipe inset(0 100% 0 0) -> inset(0) mid-pin, then exit fade up.
 */
export function useMessageScroll(wrapRef) {
  useGSAP(
    () => {
      const root = wrapRef.current;
      const introPanel = root?.querySelector('#about');
      if (!root || !introPanel) return undefined;

      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: getQuery('desktop'),
          mobile: getQuery('mobile'),
          reduced: getQuery('reduced'),
        },
        (ctx) => {
          const { desktop, reduced } = ctx.conditions;
          const scfg = MOTION.statement;

          if (reduced) {
            gsap.from('.mfs-statement, .mfs-statement-sig', {
              opacity: 0,
              duration: MOTION.duration.reducedFade,
              ease: MOTION.ease.gentle,
              clearProps: 'opacity',
              scrollTrigger: { trigger: introPanel, start: 'top 85%', once: true },
            });
            return undefined;
          }

          const statementEl = introPanel.querySelector('.mfs-statement');
          const innerEl = introPanel.querySelector('.mfs-intro-inner');
          const topBand = introPanel.querySelector('.mfs-band-track--left');
          const bottomBand = introPanel.querySelector('.mfs-band-track--right');
          const sigEl = introPanel.querySelector('.mfs-statement-sig');
          const accentWords = Array.from(introPanel.querySelectorAll('.accent-word'));

          const splitStatement = statementEl
            ? new SplitText(statementEl, { type: 'words' })
            : null;
          const words = splitStatement?.words || [];

          gsap.set(words, { opacity: scfg.wordOpacityFrom });
          gsap.set(accentWords, {
            '--underline-scale': 0,
            color: THEME_TOKENS.dark['--muted'],
          });
          if (sigEl) {
            gsap.set(sigEl, { clipPath: 'inset(0% 100% 0% 0%)', opacity: 1 });
          }

          const pinTl = gsap.timeline({
            scrollTrigger: {
              id: 'about-statement-pin',
              trigger: introPanel,
              start: 'top top',
              end: () => `+=${Math.round((window.innerHeight || 720) * scfg.pinViewportMult)}`,
              pin: true,
              pinSpacing: true,
              scrub: 0.55,
              anticipatePin: 1,
              invalidateOnRefresh: true,
            },
          });

          // Word-by-word opacity reveal (0 -> 0.65)
          if (words.length) {
            pinTl.to(
              words,
              {
                opacity: 1,
                stagger: { amount: 0.55, from: 'start' },
                duration: 0.14,
                ease: 'none',
              },
              0.04
            );
          }

          // Accent words color shift (--muted -> --accent) + left-to-right underline draw
          accentWords.forEach((word, idx) => {
            const at = 0.14 + idx * 0.13;
            pinTl.fromTo(
              word,
              { color: THEME_TOKENS.dark['--muted'], '--underline-scale': 0 },
              {
                color: THEME_TOKENS.dark['--accent'],
                '--underline-scale': 1,
                duration: 0.13,
                ease: 'power2.out',
              },
              at
            );
            // Darken accent words subtly on the light phase so contrast stays crisp on #F2F3EB
            pinTl.to(
              word,
              { color: '#263B2B', duration: 0.2, ease: 'none' },
              0.62
            );
          });

          // Signature SVG wipe while statement is pinned
          if (sigEl) {
            pinTl.fromTo(
              sigEl,
              { clipPath: 'inset(0% 100% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.24, ease: 'power2.inOut' },
              0.36
            );
          }

          // Scrub theme colors: dark (#0E0F0C) -> grey (#2E322B) -> light (#F2F3EB)
          pinTl
            .fromTo(
              introPanel,
              {
                backgroundColor: THEME_TOKENS.dark['--bg'],
                color: THEME_TOKENS.dark['--fg'],
              },
              {
                backgroundColor: '#2E322B',
                color: '#F6F6F0',
                duration: 0.4,
                ease: 'none',
              },
              0.1
            )
            .to(
              introPanel,
              {
                backgroundColor: THEME_TOKENS.light['--bg'],
                color: THEME_TOKENS.light['--fg'],
                duration: 0.3,
                ease: 'none',
              },
              0.56
            );

          // Sync CSS variables on body seamlessly as statement shifts from dark -> light
          pinTl.to(
            document.body,
            {
              '--bg': THEME_TOKENS.light['--bg'],
              '--fg': THEME_TOKENS.light['--fg'],
              '--muted': THEME_TOKENS.light['--muted'],
              '--border-subtle': THEME_TOKENS.light['--border-subtle'],
              duration: 0.3,
              ease: 'none',
            },
            0.56
          );

          // Two giant opposite-direction marquee bands scrubbed through pin
          if (topBand) {
            pinTl.fromTo(
              topBand,
              { xPercent: 0 },
              { xPercent: desktop ? -24 : -14, duration: 1, ease: 'none' },
              0
            );
          }
          if (bottomBand) {
            pinTl.fromTo(
              bottomBand,
              { xPercent: desktop ? -24 : -14 },
              { xPercent: 0, duration: 1, ease: 'none' },
              0
            );
          }

          // Statement translates up and fades cleanly right at the tail of the pin
          if (innerEl) {
            pinTl.to(
              innerEl,
              {
                yPercent: scfg.exitYPercent,
                opacity: 0,
                duration: 0.14,
                ease: 'power2.in',
              },
              0.86
            );
          }

          return () => {
            pinTl.scrollTrigger?.kill();
            pinTl.kill();
            splitStatement?.revert();
            gsap.set(
              [introPanel, innerEl, topBand, bottomBand, sigEl, ...accentWords].filter(Boolean),
              { clearProps: 'all' }
            );
          };
        }
      );
    },
    { scope: wrapRef }
  );
}
