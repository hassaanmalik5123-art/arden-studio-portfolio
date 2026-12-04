import { AnimatePresence, LazyMotion, MotionConfig, domAnimation, m } from 'framer-motion';
import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import Cursor from './components/Cursor';
import Footer from './components/Footer';
import Nav from './components/Nav';
import { loadCaseStudy, loadDemoRouter, startPrefetching } from './lib/prefetch';
import { SmoothScroll } from './lib/smooth';
import Home from './pages/Home';

const CaseStudy = lazy(loadCaseStudy);
const ShareKit = lazy(() => import('./pages/ShareKit'));
const NotFound = lazy(() => import('./pages/NotFound'));
const DemoRouter = lazy(loadDemoRouter);
// Dev-only social image renderer (removed from production builds).
const OgCard = import.meta.env.DEV ? lazy(() => import('./pages/OgCard')) : null;

const ease = [0.76, 0, 0.24, 1] as const;

function PageTransition({ children }: { children: ReactNode }) {
  return (
    <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4 }}>
      {children}
      {/* Curtain that covers the outgoing page… */}
      <m.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[90] origin-bottom bg-ink-3"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 1 }}
        transition={{ duration: 0.55, ease }}
      />
      {/* …and lifts away from the incoming one. */}
      <m.div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[90] origin-top bg-ink-3"
        initial={{ scaleY: 1 }}
        animate={{ scaleY: 0 }}
        exit={{ scaleY: 0 }}
        transition={{ duration: 0.75, ease, delay: 0.05 }}
      />
    </m.div>
  );
}

const Fallback = () => <div className="min-h-screen bg-ink" aria-busy="true" />;

function SiteRoutes() {
  const location = useLocation();
  return (
    <>
      <Nav />
      <AnimatePresence
        mode="wait"
        onExitComplete={() => {
          if (!window.location.hash) window.scrollTo(0, 0);
        }}
      >
        <PageTransition key={location.pathname}>
          <main id="main">
            <Suspense fallback={<Fallback />}>
              <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/work/:slug" element={<CaseStudy />} />
                <Route path="/links" element={<ShareKit />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </Suspense>
          </main>
          <Footer />
        </PageTransition>
      </AnimatePresence>
    </>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const isDemo = pathname.startsWith('/demo/');

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  }, []);

  // Warm up the next routes in idle time (agency pages only; demos stay lean).
  useEffect(() => (isDemo ? undefined : startPrefetching()), [isDemo]);

  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domAnimation} strict>
        {OgCard && pathname.startsWith('/__og/') ? (
          <Suspense fallback={null}>
            <Routes>
              <Route path="/__og/:slug" element={<OgCard />} />
            </Routes>
          </Suspense>
        ) : isDemo ? (
          <Suspense fallback={<Fallback />}>
            <Routes>
              <Route path="/demo/:slug/*" element={<DemoRouter />} />
            </Routes>
          </Suspense>
        ) : (
          <SmoothScroll>
            <div className="grain">
              <Cursor />
              <SiteRoutes />
            </div>
          </SmoothScroll>
        )}
      </LazyMotion>
    </MotionConfig>
  );
}
