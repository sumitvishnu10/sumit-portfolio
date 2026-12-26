import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/sections/Hero';
import MessageFromSumit from '../components/sections/MessageFromSumit';
import SplitTitleBlocks from '../components/sections/SplitTitleBlocks';
import ProjectsHallOfFame from '../components/sections/ProjectsHallOfFame';
import GithubProjects from '../components/sections/GithubProjects';
import FeatureBanner from '../components/sections/FeatureBanner';
import SkillsAndCerts from '../components/sections/SkillsAndCerts';
import CelebrateSection from '../components/sections/CelebrateSection';
import Footer from '../components/layout/Footer';
import {
  scrollToTarget,
} from '../config/motion';
import Panel from '../components/ui/Panel';
import { useScrollEngine } from '../lib/scroll/engine';
import { useHeroScroll } from '../hooks/scroll/useHeroScroll';
import { useVelocitySkew } from '../hooks/scroll/useVelocitySkew';

export default function Home({ preloaderDone = true }) {
  const location = useLocation();
  const pageRef = useRef(null);

  useScrollEngine(pageRef, preloaderDone);
  useHeroScroll(pageRef, preloaderDone);
  useVelocitySkew(pageRef);

  useEffect(() => {
    document.title = 'Sumit Vishnu | Full-Stack Developer';
  }, []);

  useEffect(() => {
    const targetId = location.state?.scrollTo || null;
    if (!targetId) return undefined;

    const timer = setTimeout(() => {
      scrollToTarget(targetId, 0, { immediate: true });
    }, 120);
    const settleTimer = setTimeout(() => {
      scrollToTarget(targetId, 0, { immediate: true });
    }, 700);

    return () => {
      clearTimeout(timer);
      clearTimeout(settleTimer);
    };
  }, [location.state]);

  return (
    <div ref={pageRef} className="lando-page">
      <main id="main-content">
        <Hero preloaderDone={preloaderDone} />
        <MessageFromSumit />
        <Panel
          id="selected-work"
          theme="light"
          bg="topo"
          transitionIn="sheet"
          tall
          label="Selected Work"
          className="selected-work-panel bg-light"
        >
          <div data-panel-content>
            <SplitTitleBlocks />
            <GithubProjects />
          </div>
        </Panel>
        <ProjectsHallOfFame />
        <FeatureBanner />
        <SkillsAndCerts />
        <CelebrateSection />
      </main>

      <Footer />
    </div>
  );
}
