import { Suspense, lazy, useCallback, useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Preloader from './components/layout/Preloader';
import Navbar from './components/layout/Navbar';
import SmoothScroll from './components/ui/SmoothScroll';
import ScrollHUD from './components/ui/ScrollHUD';
import { ToastProvider } from './components/ui/Toast';
import { RouteTransitionProvider } from './components/ui/RouteTransition';
import { ResumeViewerProvider } from './components/ui/ResumeViewer';
import { refreshScrollTriggers } from './config/motion';

const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const NotFound = lazy(() => import('./pages/NotFound'));

function isIntroSkipped() {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('skipIntro') === '1';
  } catch {
    return false;
  }
}

function PortfolioShell() {
  const [preloaderDone, setPreloaderDone] = useState(() => isIntroSkipped());

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
    refreshScrollTriggers();
  }, []);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Preloader onComplete={handlePreloaderComplete} />

      <Navbar preloaderDone={preloaderDone} />
      <ScrollHUD />

      <SmoothScroll>
        <div id="app-shell-content">
          <Suspense fallback={null}>
            <Routes>
              <Route path="/" element={<Home preloaderDone={preloaderDone} />} />
              <Route path="/project/:id" element={<ProjectDetail />} />
              <Route path="/projects/:id" element={<ProjectDetail />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </div>
      </SmoothScroll>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <RouteTransitionProvider>
          <ResumeViewerProvider>
            <PortfolioShell />
          </ResumeViewerProvider>
        </RouteTransitionProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
