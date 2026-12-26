import {
  gsap,
  useGSAP,
  ScrollTrigger,
  MOTION,
  THEME_TOKENS,
  getQuery,
} from '../../config/motion';

export function applyThemeTokens(themeKey, { immediate = false } = {}) {
  const tokens = THEME_TOKENS[themeKey] || THEME_TOKENS.light;
  if (typeof document === 'undefined') return;
  document.body.dataset.activeTheme = themeKey;

  if (immediate) {
    gsap.set(document.body, tokens);
    return;
  }

  gsap.to(document.body, {
    ...tokens,
    duration: MOTION.theme.tweenDuration,
    ease: MOTION.theme.ease,
    overwrite: 'auto',
  });
}

/**
 * Drives global CSS variables (--bg, --fg, --accent, --muted) on <body>
 * as sections with [data-theme="light" | "dark" | "grey"] enter/re-enter the viewport.
 */
export function useThemeController(scopeRef) {
  useGSAP(
    () => {
      const root = scopeRef.current;
      if (!root) return undefined;

      // Default hero initial light tokens
      applyThemeTokens('light', { immediate: true });

      const sections = Array.from(root.querySelectorAll('#home, [data-theme]'));
      const mm = gsap.matchMedia();

      mm.add(
        {
          allow: getQuery('allowMotion'),
          reduced: getQuery('reduced'),
        },
        (ctx) => {
          const { reduced } = ctx.conditions;
          const triggers = sections.map((sec) => {
            const themeKey = sec.id === 'home' ? 'light' : sec.dataset.theme || 'light';
            const hasScrubbedTheme = sec.dataset.themeScrub === 'true';

            return ScrollTrigger.create({
              trigger: sec,
              start: 'top 52%',
              end: 'bottom 52%',
              onEnter: () => {
                if (hasScrubbedTheme) return;
                applyThemeTokens(themeKey, { immediate: reduced });
              },
              onEnterBack: () => {
                if (hasScrubbedTheme) return;
                applyThemeTokens(themeKey, { immediate: reduced });
              },
            });
          });

          return () => {
            triggers.forEach((t) => t.kill());
            gsap.set(document.body, {
              clearProps: '--bg,--fg,--accent,--muted,--surface,--border-subtle',
            });
            delete document.body.dataset.activeTheme;
          };
        }
      );
    },
    { scope: scopeRef }
  );
}
