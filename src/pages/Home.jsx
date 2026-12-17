import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Hero from '../components/sections/Hero';
import About from '../components/sections/About';
import Experience from '../components/sections/Experience';
import Skills from '../components/sections/Skills';
import FeaturedProjects from '../components/sections/FeaturedProjects';
import GithubProjects from '../components/sections/GithubProjects';
import Certifications from '../components/sections/Certifications';
import Contact from '../components/sections/Contact';
import NyxoraSection from '../components/sections/NyxoraSection';
import { gsap, useGSAP, MOTION, refreshScrollTriggers } from '../config/motion';

export default function Home() {
  const containerRef = useRef(null);
  const location = useLocation();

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
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }, 120);

    return () => clearTimeout(timer);
  }, [location.state, location.hash]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(MOTION.queries.allowMotion, () => {
        gsap.to(containerRef.current, {
          '--color-bg': '#FCFAF5',
          '--color-cloud': '#FCFAF5',
          '--color-soft-sky': '#FCFAF5',
          '--color-text': '#253129',
          scrollTrigger: { trigger: '#about', start: 'top 80%', end: 'top 20%', scrub: 1 },
        });

        gsap.to(containerRef.current, {
          '--color-bg': '#E8F0E1',
          '--color-cloud': '#E8F0E1',
          '--color-soft-sky': '#E8F0E1',
          scrollTrigger: { trigger: '#skills', start: 'top 80%', end: 'top 20%', scrub: 1 },
        });

        gsap.to(containerRef.current, {
          '--color-bg': '#F4E3D7',
          '--color-cloud': '#F4E3D7',
          '--color-soft-sky': '#F4E3D7',
          scrollTrigger: { trigger: '#projects', start: 'top 80%', end: 'top 20%', scrub: 1 },
        });

        gsap.to(containerRef.current, {
          '--color-bg': '#E1E0EA',
          '--color-cloud': '#E1E0EA',
          '--color-soft-sky': '#E1E0EA',
          scrollTrigger: { trigger: '#experience', start: 'top 80%', end: 'top 20%', scrub: 1 },
        });

        gsap.to(containerRef.current, {
          '--color-bg': '#1E212B',
          '--color-cloud': '#1E212B',
          '--color-soft-sky': '#1E212B',
          '--color-text': '#F5F1E8',
          scrollTrigger: { trigger: '#contact', start: 'top 80%', end: 'top 20%', scrub: 1 },
        });
      });
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      style={{
        backgroundColor: 'var(--color-bg)',
        color: 'var(--color-text)',
        minHeight: '100vh',
      }}
    >
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content">
        <Hero />
        <About />
        <Skills />
        <FeaturedProjects />
        <GithubProjects />
        <Experience />
        <Certifications />
        <NyxoraSection />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
