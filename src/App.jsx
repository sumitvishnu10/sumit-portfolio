import { useRef } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import CustomCursor from './components/ui/CustomCursor';
import Home from './pages/Home';
import ProjectDetail from './pages/ProjectDetail';
import NotFound from './pages/NotFound';
import { gsap, useGSAP, MOTION, refreshScrollTriggers } from './config/motion';

function AnimatedRoutes() {
  const location = useLocation();
  const routeRef = useRef(null);
  const isFirstRender = useRef(true);

  useGSAP(
    () => {
      if (isFirstRender.current) {
        isFirstRender.current = false;
        refreshScrollTriggers();
        return;
      }

      const mm = gsap.matchMedia();
      mm.add(MOTION.queries.allowMotion, () => {
        gsap.from(routeRef.current, {
          opacity: 0,
          y: 16,
          duration: MOTION.duration.fast,
          ease: MOTION.ease.out,
          clearProps: 'transform,opacity',
          onComplete: refreshScrollTriggers,
        });
      });

      mm.add(MOTION.queries.reducedMotion, () => {
        refreshScrollTriggers();
      });
    },
    { scope: routeRef, dependencies: [location.pathname] }
  );

  return (
    <div ref={routeRef}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/project/:id" element={<ProjectDetail />} />
        <Route path="/projects/:id" element={<ProjectDetail />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <CustomCursor />
      <AnimatedRoutes />
    </BrowserRouter>
  );
}

export default App;
