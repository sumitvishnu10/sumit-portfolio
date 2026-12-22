import { useState } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Home from './pages/Home';
import ProjectDetail from './pages/ProjectDetail';
import NotFound from './pages/NotFound';
import Preloader from './components/layout/Preloader';
import Navbar from './components/layout/Navbar';
import SmoothScroll from './components/ui/SmoothScroll';
import CustomCursor from './components/ui/CustomCursor';
import ScrollHUD from './components/ui/ScrollHUD';
import { ToastProvider } from './components/ui/Toast';
import { RouteTransitionProvider } from './components/ui/RouteTransition';
import { refreshScrollTriggers } from './config/motion';

function PortfolioShell() {
  const location = useLocation();
  const [preloaderDone, setPreloaderDone] = useState(() => {
    try {
      return Boolean(sessionStorage.getItem('sv_preloaded'));
    } catch {
      return true;
    }
  });

  const isHome = location.pathname === '/';

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Preloader
        onComplete={() => {
          setPreloaderDone(true);
          refreshScrollTriggers();
        }}
      />

      <Navbar preloaderDone={preloaderDone} />
      <ScrollHUD showSectionDots={isHome} />
      <CustomCursor />

      <SmoothScroll>
        <Routes>
          <Route path="/" element={<Home preloaderDone={preloaderDone} />} />
          <Route path="/project/:id" element={<ProjectDetail />} />
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </SmoothScroll>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <RouteTransitionProvider>
          <PortfolioShell />
        </RouteTransitionProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
