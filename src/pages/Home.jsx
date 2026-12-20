import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import PanelDots from '../components/layout/PanelDots';
import Hero from '../components/sections/Hero';
import About from '../components/sections/About';
import Skills from '../components/sections/Skills';
import FeaturedProjects from '../components/sections/FeaturedProjects';
import GithubProjects from '../components/sections/GithubProjects';
import Experience from '../components/sections/Experience';
import Certifications from '../components/sections/Certifications';
import NyxoraSection from '../components/sections/NyxoraSection';
import Contact from '../components/sections/Contact';
import { useSnapScroll } from '../hooks/useSnapScroll';
import { refreshScrollTriggers } from '../config/motion';

export default function Home() {
  const stageRef = useRef(null);
  const location = useLocation();
  const { activeIndex, panelsMeta, isDarkHeader, scrollToPanel } = useSnapScroll(stageRef);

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
      scrollToPanel(targetId);
    }, 100);

    return () => clearTimeout(timer);
  }, [location.state, location.hash, scrollToPanel]);

  const activeSectionId = panelsMeta[activeIndex]?.id;

  return (
    <div ref={stageRef} className="panels-stage">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar
        onNavigateSection={scrollToPanel}
        activeSectionId={activeSectionId}
        isDark={isDarkHeader}
      />

      <PanelDots
        panels={panelsMeta}
        activeIndex={activeIndex}
        onSelect={scrollToPanel}
        isDark={isDarkHeader}
      />

      <main id="main-content">
        <Hero onExploreWork={() => scrollToPanel('projects')} />
        <About />
        <Skills />
        <FeaturedProjects />
        <GithubProjects />
        <Experience />
        <Certifications />
        <NyxoraSection />
        <Contact />
      </main>
    </div>
  );
}
