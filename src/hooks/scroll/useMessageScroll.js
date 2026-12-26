import {
  gsap,
  useGSAP,
  SplitText,
  MOTION,
  THEME_TOKENS,
  getQuery,
} from '../../config/motion';
import { registerPinned } from '../../lib/scroll/engine';
import { applyThemeTokens } from './useThemeController';

/**
 * Step 2 — Message / Statement section:
 * - Slides in cleanly from the bottom after hero-exit lockup handoff with SplitText heading line-reveal.
 * - Theme stays dark (#101110 / var(--dark)) throughout the statement section.
 * - Pinned for ~1.6 viewports on desktop and mobile (disabled under reduced motion).
 * - Statement words scrub from muted -> full off-white while accent words ignite in lime with underline draw.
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
            ? new SplitText(statementEl, { type: 'lines,words', mask: 'lines' })
            : null;
          const lines = splitStatement?.lines || [];
          const words = splitStatement?.words || [];

          gsap.set(introPanel, {
            backgroundColor: THEME_TOKENS.dark['--bg'],
            color: THEME_TOKENS.dark['--fg'],
          });
          gsap.set(words, { opacity: scfg.wordOpacityFrom });
          accentWords.forEach((word, idx) => {
            gsap.set(word, {
              '--underline-scale': idx === 0 ? 1 : 0,
              color: idx === 0 ? THEME_TOKENS.dark['--accent'] : 'rgba(200, 255, 46, 0.72)',
            });
          });
          if (sigEl) {
            gsap.set(sigEl, { clipPath: 'inset(0% 100% 0% 0%)', opacity: 1 });
          }

          // Heading SplitText line-reveal as the statement panel slides in from the bottom
          let lineRevealTween = null;
          if (lines.length) {
            lineRevealTween = gsap.from(lines, {
              yPercent: 95,
              opacity: 0,
              duration: MOTION.duration.base,
              stagger: MOTION.stagger.lines,
              ease: MOTION.ease.expo,
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: introPanel,
                start: 'top 94%',
                toggleActions: 'play none none reverse',
                refreshPriority: 9,
                invalidateOnRefresh: true,
              },
            });
          }

          const pinTl = gsap.timeline({
            scrollTrigger: {
              id: 'about-statement-pin',
              trigger: introPanel,
              start: 'top top',
              end: () => `+=${Math.round((window.innerHeight || 720) * scfg.pinViewportMult)}`,
              pin: true,
              pinSpacing: true,
              scrub: 0.1,
              anticipatePin: 1,
              refreshPriority: 8,
              invalidateOnRefresh: true,
              onEnter: () => applyThemeTokens('dark', { immediate: true }),
              onLeaveBack: () => applyThemeTokens('dark', { immediate: true }),
              onLeave: () => applyThemeTokens('light', { immediate: true }),
              onEnterBack: () => applyThemeTokens('light', { immediate: true }),
            },
          });

          // Word-by-word opacity reveal (0.04 -> 0.56) so 0.68 peak stop is 100% illuminated
          if (words.length) {
            pinTl.to(
              words,
              {
                opacity: 1,
                stagger: { amount: 0.44, from: 'start' },
                duration: 0.12,
                ease: 'none',
              },
              0.04
            );
          }

          // Accent words color shift (--muted -> --accent) + left-to-right underline draw
          accentWords.forEach((word, idx) => {
            const at = 0.12 + idx * 0.14;
            pinTl.fromTo(
              word,
              { color: THEME_TOKENS.dark['--muted'], '--underline-scale': 0 },
              {
                color: THEME_TOKENS.dark['--accent'],
                '--underline-scale': 1,
                duration: 0.12,
                ease: 'power2.out',
              },
              at
            );
          });

          // Signature wipe completes cleanly by 0.60
          if (sigEl) {
            pinTl.fromTo(
              sigEl,
              { clipPath: 'inset(0% 100% 0% 0%)' },
              { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.22, ease: 'power2.inOut' },
              0.38
            );
          }

          // Keep marquees visible during pin and soften gently at tail without blanking screen
          if (topBand) {
            pinTl.fromTo(
              topBand,
              { xPercent: 0, opacity: 1 },
              { xPercent: desktop ? -24 : -14, duration: 1, ease: 'none' },
              0
            );
            pinTl.to(topBand, { opacity: 0.15, duration: 0.16, ease: 'power1.out' }, 0.84);
          }
          if (bottomBand) {
            pinTl.fromTo(
              bottomBand,
              { xPercent: desktop ? -24 : -14, opacity: 1 },
              { xPercent: 0, duration: 1, ease: 'none' },
              0
            );
            pinTl.to(bottomBand, { opacity: 0.15, duration: 0.16, ease: 'power1.out' }, 0.84);
          }

          const unregisterPin = registerPinned({
            id: 'about',
            start: () => pinTl.scrollTrigger?.start ?? 0,
            end: () => pinTl.scrollTrigger?.end ?? 0,
            snapPoints: [0, 0.75],
          });

          // Lift & soften statement gently right as grey->light transition begins (no early blank void)
          if (innerEl) {
            pinTl.to(
              innerEl,
              {
                yPercent: scfg.exitYPercent,
                opacity: 0.12,
                duration: 0.16,
                ease: 'power2.inOut',
              },
              0.84
            );
          }

          if (accentWords.length) {
            pinTl.to(
              accentWords,
              {
                color: THEME_TOKENS.light['--accent-ink'],
                duration: 0.1,
                ease: 'none',
              },
              0.88
            );
          }

          // Theme scrub dark -> grey -> light at the tail of #about
          pinTl.fromTo(
            introPanel,
            { backgroundColor: THEME_TOKENS.dark['--bg'], color: THEME_TOKENS.dark['--fg'] },
            {
              backgroundColor: THEME_TOKENS.grey['--bg'],
              color: THEME_TOKENS.grey['--fg'],
              duration: 0.08,
              ease: 'none',
              immediateRender: false,
            },
            0.84
          );
          pinTl.fromTo(
            introPanel,
            { backgroundColor: THEME_TOKENS.grey['--bg'], color: THEME_TOKENS.grey['--fg'] },
            {
              backgroundColor: THEME_TOKENS.light['--bg'],
              color: THEME_TOKENS.light['--fg'],
              duration: 0.08,
              ease: 'none',
              immediateRender: false,
            },
            0.92
          );

          return () => {
            unregisterPin();
            applyThemeTokens('light', { immediate: true });
            lineRevealTween?.scrollTrigger?.kill();
            lineRevealTween?.kill();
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
