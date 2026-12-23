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
  MOTION,
  refreshScrollTriggers,
  scrollToTarget,
  getQuery,
} from '../config/motion';
import { useHeroScroll } from '../hooks/scroll/useHeroScroll';
import { useThemeController } from '../hooks/scroll/useThemeController';
import { useVelocitySkew } from '../hooks/scroll/useVelocitySkew';

export default function Home({ preloaderDone = true }) {
  const location = useLocation();
  const pageRef = useRef(null);

  useHeroScroll(pageRef, preloaderDone);
  useThemeController(pageRef);
  useVelocitySkew(pageRef);

  useEffect(() => {
    document.title = 'Sumit Vishnu | Full-Stack Developer';
    let cancelled = false;
    const safeRefresh = () => {
      if (!cancelled) refreshScrollTriggers();
    };

    document.fonts?.ready.then(safeRefresh);
    window.addEventListener('load', safeRefresh);

    const imgs = Array.from(document.querySelectorAll('#main-content img'));
    const pendingImgs = imgs.filter((img) => !img.complete);
    pendingImgs.forEach((img) => {
      img.addEventListener('load', safeRefresh, { once: true });
      img.addEventListener('error', safeRefresh, { once: true });
    });

    const dataTimer = setTimeout(safeRefresh, 180);

    return () => {
      cancelled = true;
      clearTimeout(dataTimer);
      window.removeEventListener('load', safeRefresh);
      pendingImgs.forEach((img) => {
        img.removeEventListener('load', safeRefresh);
        img.removeEventListener('error', safeRefresh);
      });
    };
  }, [preloaderDone]);

  useEffect(() => {
    const targetId = location.state?.scrollTo || (location.hash ? location.hash.slice(1) : null);
    if (!targetId) return undefined;

    const timer = setTimeout(() => {
      scrollToTarget(targetId, 0);
    }, 120);

    return () => clearTimeout(timer);
  }, [location.state, location.hash]);

  // Subtle stacked scale exit on non-pinned panels (desktop only)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(getQuery('desktop'), () => {
        const overlapSelectors = [
          { section: '#about-story', inner: '.section-container' },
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

        refreshScrollTriggers();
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
