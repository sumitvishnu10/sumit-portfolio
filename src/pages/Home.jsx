import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/sections/Hero';
import MessageFromSumit from '../components/sections/MessageFromSumit';
import SplitTitleBlocks from '../components/sections/SplitTitleBlocks';
import ProjectsHallOfFame from '../components/sections/ProjectsHallOfFame';
import GithubProjects from '../components/sections/GithubProjects';
import FeatureBanner from '../components/sections/FeatureBanner';
import SkillsAndCerts from '../components/sections/SkillsAndCerts';
import NyxoraSocials from '../components/sections/NyxoraSocials';
import Footer from '../components/layout/Footer';
import {
  gsap,
  useGSAP,
  ScrollTrigger,
  Observer,
  MOTION,
  refreshScrollTriggers,
  scrollToTarget,
  getLenisInstance,
  isFxForced,
  shouldReduceMotion,
} from '../config/motion';
import {
  registerHeroSnapGoTo,
  setHeroPanelActive,
  setHeaderHeroDark,
  setHeroSwapPaused,
  emitHeroNextPanelReveal,
} from '../config/heroSnap';

export default function Home({ preloaderDone = true }) {
  const location = useLocation();
  const pageRef = useRef(null);

  useEffect(() => {
    document.title = 'Sumit Vishnu | Full-Stack Developer';
    document.fonts?.ready.then(() => refreshScrollTriggers());
    window.addEventListener('load', refreshScrollTriggers);
    return () => window.removeEventListener('load', refreshScrollTriggers);
  }, []);

  useEffect(() => {
    const targetId = location.state?.scrollTo || (location.hash ? location.hash.slice(1) : null);
    if (!targetId) return;

    const timer = setTimeout(() => {
      scrollToTarget(targetId, 0);
    }, 120);

    return () => clearTimeout(timer);
  }, [location.state, location.hash]);

  // Observer-driven time-based Hero snap-out + reversible return
  useGSAP(
    () => {
      if (!preloaderDone) return undefined;
      const root = pageRef.current;
      const heroEl = root?.querySelector('#home');
      const aboutEl = root?.querySelector('#about');
      if (!root || !heroEl || !aboutEl) return undefined;

      const initialTarget = location.state?.scrollTo || (location.hash ? location.hash.slice(1) : null);
      const startUnlocked = Boolean(initialTarget && initialTarget !== 'home') || window.scrollY > 40;

      const isMobile = window.innerWidth < 768;
      const reduced = shouldReduceMotion();
      const fxForced = isFxForced();

      let mode = startUnlocked ? 'postHero' : 'hero'; // 'hero' | 'transitioning' | 'postHero'
      let heroOutTl = null;
      let heroObs = null;
      let nextRevealFired = false;

      const getHeroHeight = () => heroEl.offsetHeight || window.innerHeight;

      const lockDocument = () => {
        getLenisInstance()?.stop();
        document.body.style.overflow = 'hidden';
      };

      const unlockDocument = () => {
        document.body.style.overflow = '';
        getLenisInstance()?.start();
      };

      const finishHeroOut = () => {
        heroOutTl?.kill();
        heroOutTl = null;
        gsap.set(aboutEl, { clearProps: 'transform,opacity' });
        setHeaderHeroDark(false);
        setHeroPanelActive(false);
        unlockDocument();
        const heroH = getHeroHeight();
        window.scrollTo(0, heroH);
        getLenisInstance()?.scrollTo(heroH, { immediate: true });
        mode = 'postHero';
        heroObs?.disable();
        ScrollTrigger.refresh();
      };

      const finishHeroReturn = () => {
        heroOutTl?.kill();
        heroOutTl = null;
        gsap.set(aboutEl, { clearProps: 'transform,opacity' });
        gsap.set(heroEl, { clearProps: 'backgroundColor,opacity' });
        gsap.set(
          heroEl.querySelectorAll(
            '.hero-out-group, .hero-portrait-stage, .hero-fx-scale, .hero-name, .hero-backdrop, .hero-float-layer, .lando-hero-top, .lando-hero-bottom, .hero-out-band, .hero-out-band-track, .hero-out-signature'
          ),
          { clearProps: 'all' }
        );
        setHeaderHeroDark(false);
        setHeroPanelActive(true);
        setHeroSwapPaused(false);
        mode = 'hero';
        lockDocument();
        window.scrollTo(0, 0);
        heroObs?.enable();
        ScrollTrigger.refresh();
      };

      const createHeroOutTimeline = (startAtEnd = false) => {
        heroOutTl?.kill();
        const heroH = getHeroHeight();
        const cfg = MOTION.heroOut;

        if (reduced && !fxForced) {
          const rTl = gsap.timeline({ paused: true });
          rTl
            .to(heroEl, { opacity: 0, duration: cfg.reducedDuration, ease: 'power1.inOut' }, 0)
            .fromTo(
              aboutEl,
              { opacity: 0.25 },
              { opacity: 1, duration: cfg.reducedDuration, ease: 'power1.inOut' },
              0
            );
          heroOutTl = rTl;
          return rTl;
        }

        const outGroup = heroEl.querySelector('.hero-out-group');
        const portraitStage = heroEl.querySelector('.hero-portrait-stage');
        const fxScale = heroEl.querySelector('.hero-fx-scale');
        const nameEl = heroEl.querySelector('.hero-name');
        const fadesOut = heroEl.querySelectorAll('.hero-backdrop, .hero-float-layer, .lando-hero-top');
        const bottomEl = heroEl.querySelector('.lando-hero-bottom');
        const bandBehindWrap = heroEl.querySelector('.hero-out-band--behind');
        const bandFrontWrap = heroEl.querySelector('.hero-out-band--front');
        const bandBehindTrack = heroEl.querySelector('.hero-out-band-track--behind');
        const bandFrontTrack = heroEl.querySelector('.hero-out-band-track--front');
        const outSig = heroEl.querySelector('.hero-out-signature');

        const cardClipEnd = isMobile ? cfg.cardClipMobile : cfg.cardClipDesktop;

        const tl = gsap.timeline({
          paused: true,
          onUpdate: () => {
            const t = tl.time();
            const isDarkStage = t >= 0.45 && t < 1.72;
            setHeaderHeroDark(isDarkStage);
            if (!tl.reversed() && !nextRevealFired && t >= cfg.exitStart + 0.08) {
              nextRevealFired = true;
              emitHeroNextPanelReveal();
            }
          },
        });

        // Stage initial card clip & signature state cleanly
        gsap.set(portraitStage, {
          clipPath: cfg.cardClipStart,
          backgroundColor: 'rgba(232, 231, 224, 0)',
        });
        gsap.set(outSig, {
          clipPath: 'inset(0% 100% 0% 0%)',
          scale: 1.1,
          rotation: -12,
        });
        gsap.set([bandBehindWrap, bandFrontWrap], { opacity: 0 });
        gsap.set(bandBehindTrack, { xPercent: -50 });
        gsap.set(bandFrontTrack, { xPercent: 0 });

        // 1. 0.00-0.60s: Portrait card shrinks + inner scale + wordmark/backdrop/tagline exit
        tl.to(
          portraitStage,
          {
            clipPath: cardClipEnd,
            backgroundColor: 'rgba(232, 231, 224, 1)',
            duration: cfg.shrinkDuration,
            ease: 'power3.inOut',
          },
          cfg.shrinkStart
        )
          .to(
            fxScale,
            {
              scale: cfg.innerScaleEnd,
              duration: cfg.shrinkDuration,
              ease: 'power3.inOut',
            },
            cfg.shrinkStart
          )
          .to(
            nameEl,
            {
              scale: cfg.wordmarkScaleEnd,
              opacity: 0,
              duration: cfg.shrinkDuration,
              ease: 'power2.out',
            },
            cfg.shrinkStart
          )
          .to(
            fadesOut,
            {
              opacity: 0,
              duration: cfg.shrinkDuration * 0.85,
              ease: 'power2.out',
            },
            cfg.shrinkStart
          )
          .to(
            bottomEl,
            {
              yPercent: 100,
              opacity: 0,
              duration: cfg.shrinkDuration * 0.85,
              ease: 'power2.in',
            },
            cfg.shrinkStart
          );

        // 2. 0.10-0.90s: Page background morphs off-white -> #8D8F88 -> #1E212B
        tl.fromTo(
          heroEl,
          { backgroundColor: cfg.bgColors.start },
          {
            keyframes: [
              { backgroundColor: cfg.bgColors.mid, duration: cfg.bgMorphDuration * 0.44 },
              { backgroundColor: cfg.bgColors.end, duration: cfg.bgMorphDuration * 0.56 },
            ],
            ease: 'none',
          },
          cfg.bgMorphStart
        );

        // 3. 0.30-1.20s: Two 9vw uppercase bands glide horizontally in opposite directions
        tl.to(
          [bandBehindWrap, bandFrontWrap],
          {
            opacity: 0.9,
            duration: 0.22,
            ease: 'power2.out',
          },
          cfg.bandStart
        )
          .to(
            bandBehindTrack,
            {
              xPercent: 0,
              duration: cfg.bandDuration,
              ease: 'power2.inOut',
            },
            cfg.bandStart
          )
          .to(
            bandFrontTrack,
            {
              xPercent: -50,
              duration: cfg.bandDuration,
              ease: 'power2.inOut',
            },
            cfg.bandStart
          );

        // 4. 0.40-1.30s: Lime signature (-12deg) wipes over card
        tl.to(
          outSig,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            scale: 1,
            duration: cfg.signatureDuration,
            ease: 'power2.inOut',
          },
          cfg.signatureStart
        );

        // 5. 1.10-1.80s: Card + bands + signature move up and out while next panel (#about) slides in from below
        tl.to(
          outGroup,
          {
            yPercent: -100,
            duration: cfg.exitDuration,
            ease: 'power3.inOut',
          },
          cfg.exitStart
        ).fromTo(
          aboutEl,
          { y: 0 },
          {
            y: -heroH,
            duration: cfg.exitDuration,
            ease: 'power3.inOut',
          },
          cfg.exitStart
        );

        if (startAtEnd) {
          tl.progress(1);
        }
        heroOutTl = tl;
        return tl;
      };

      const playForwardOut = () => {
        if (mode !== 'hero') return;
        mode = 'transitioning';
        nextRevealFired = false;
        setHeroSwapPaused(true);
        lockDocument();
        heroObs?.disable();

        const tl = createHeroOutTimeline(false);
        tl.eventCallback('onComplete', finishHeroOut);
        tl.play(0);
      };

      const playReverseToHero = () => {
        if (mode !== 'postHero') return;
        mode = 'transitioning';
        setHeroSwapPaused(true);
        setHeroPanelActive(true);
        lockDocument();
        heroObs?.disable();

        const heroH = getHeroHeight();
        window.scrollTo(0, 0);
        gsap.set(aboutEl, { y: -heroH });

        const tl = createHeroOutTimeline(true);
        tl.eventCallback('onReverseComplete', finishHeroReturn);
        tl.reverse(tl.duration());
      };

      // Expose unified goTo for Navbar Menu links, ScrollHUD dots, and Hero buttons
      const unregisterGoTo = registerHeroSnapGoTo((target, offset = 0) => {
        if (mode === 'transitioning') return;

        if (target === 0 || target === 'home' || target === '#home') {
          if (mode === 'hero') return;
          const heroH = getHeroHeight();
          if (window.scrollY <= heroH + 60) {
            playReverseToHero();
          } else {
            const lenis = getLenisInstance();
            if (reduced || !lenis) {
              window.scrollTo(0, heroH);
              playReverseToHero();
            } else {
              lenis.scrollTo(heroH, {
                duration: 0.7,
                onComplete: () => playReverseToHero(),
              });
            }
          }
          return;
        }

        if ((target === 'about' || target === '#about') && mode === 'hero') {
          playForwardOut();
          return;
        }

        if (mode === 'hero') {
          // Jump straight past hero into deeper target section cleanly
          setHeroPanelActive(false);
          setHeaderHeroDark(false);
          setHeroSwapPaused(true);
          unlockDocument();
          mode = 'postHero';
          heroObs?.disable();
          const heroH = getHeroHeight();
          window.scrollTo(0, heroH);
          ScrollTrigger.refresh();
          requestAnimationFrame(() => scrollToTarget(target, offset));
          return;
        }

        scrollToTarget(target, offset);
      });

      // Expose diagnostic hook for automated 0/25/50/75/100 proof without touching production behavior
      window.__heroSnapControl = {
        getState: () => mode,
        playOut: () => playForwardOut(),
        playBack: () => playReverseToHero(),
      };

      // Observer locking wheel/touch while on Hero
      heroObs = Observer.create({
        target: window,
        type: 'wheel,touch,pointer',
        tolerance: MOTION.heroOut.observerTolerance,
        preventDefault: true,
        onChangeY: (self) => {
          if (mode !== 'hero') return;
          const isWheel = self.event?.type === 'wheel';
          const wantNext = isWheel ? self.deltaY > 0 : self.deltaY < 0;
          if (wantNext) playForwardOut();
        },
      });

      if (mode === 'hero') {
        lockDocument();
        setHeroPanelActive(true);
        heroObs.enable();
      } else {
        unlockDocument();
        setHeroPanelActive(false);
        heroObs.disable();
      }

      // Keyboard navigation + Post-Hero top-edge reverse detection
      const onKeyDown = (e) => {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) {
          return;
        }

        if (mode === 'hero') {
          if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.code === 'Space') {
            if (e.code === 'Space' && (tag === 'A' || tag === 'BUTTON')) return;
            e.preventDefault();
            playForwardOut();
          }
        } else if (mode === 'postHero') {
          const heroH = getHeroHeight();
          if (
            (e.key === 'ArrowUp' || e.key === 'PageUp') &&
            window.scrollY <= heroH + 12
          ) {
            e.preventDefault();
            playReverseToHero();
          }
        }
      };

      let touchStartY = 0;
      const onPostHeroWheel = (e) => {
        if (mode !== 'postHero') return;
        const heroH = getHeroHeight();
        if (window.scrollY <= heroH + 6 && e.deltaY < -8) {
          e.preventDefault();
          playReverseToHero();
        }
      };

      const onPostHeroTouchStart = (e) => {
        touchStartY = e.touches?.[0]?.clientY || 0;
      };

      const onPostHeroTouchMove = (e) => {
        if (mode !== 'postHero') return;
        const heroH = getHeroHeight();
        const curY = e.touches?.[0]?.clientY || 0;
        if (window.scrollY <= heroH + 6 && curY - touchStartY > 14) {
          e.preventDefault();
          playReverseToHero();
        }
      };

      const onPostHeroScroll = () => {
        if (mode !== 'postHero') return;
        const heroH = getHeroHeight();
        if (window.scrollY < heroH - 6) {
          playReverseToHero();
        }
      };

      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('wheel', onPostHeroWheel, { passive: false });
      window.addEventListener('touchstart', onPostHeroTouchStart, { passive: true });
      window.addEventListener('touchmove', onPostHeroTouchMove, { passive: false });
      window.addEventListener('scroll', onPostHeroScroll, { passive: true });

      return () => {
        delete window.__heroSnapControl;
        unregisterGoTo();
        heroObs?.kill();
        heroOutTl?.kill();
        window.removeEventListener('keydown', onKeyDown);
        window.removeEventListener('wheel', onPostHeroWheel);
        window.removeEventListener('touchstart', onPostHeroTouchStart);
        window.removeEventListener('touchmove', onPostHeroTouchMove);
        window.removeEventListener('scroll', onPostHeroScroll);
        gsap.set(aboutEl, { clearProps: 'transform,opacity' });
        gsap.set(heroEl, { clearProps: 'backgroundColor,opacity' });
        setHeaderHeroDark(false);
        setHeroSwapPaused(false);
        unlockDocument();
      };
    },
    { scope: pageRef, dependencies: [preloaderDone] }
  );

  // Subtle stacked scale exit on non-pinned sections while preserving strict #0E0F0C / #F6F6F0 contrast
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.desktop, () => {
        const overlapSelectors = [
          { section: '#about', inner: '.mfs-story-block' },
          { section: '#opensource', inner: '.section-container' },
          { section: '#experience', inner: '.fb-layout' },
          { section: '#nyxora', inner: '.section-container' },
        ];

        const overlapTweens = overlapSelectors.map(({ section, inner }) => {
          const sec = pageRef.current?.querySelector(section);
          const target = sec?.querySelector(inner);
          if (!sec || !target) return null;
          return gsap.to(target, {
            scale: 0.96,
            opacity: 0.88,
            transformOrigin: 'center bottom',
            ease: MOTION.ease.scrub,
            scrollTrigger: {
              trigger: sec,
              start: 'bottom 60%',
              end: 'bottom top',
              scrub: true,
            },
          });
        });

        ScrollTrigger.refresh();
        return () => overlapTweens.forEach((t) => t?.kill());
      });
    },
    { scope: pageRef }
  );

  return (
    <div ref={pageRef} className="lando-page">
      <main id="main-content">
        <Hero preloaderDone={preloaderDone} />
        <MessageFromSumit />
        <SplitTitleBlocks />
        <ProjectsHallOfFame />
        <GithubProjects />
        <FeatureBanner />
        <SkillsAndCerts />
        <NyxoraSocials />
      </main>

      <Footer />
    </div>
  );
}
