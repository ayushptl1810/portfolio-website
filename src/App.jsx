import React, { Suspense, lazy, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import PageTransitionManager from "./transitions/PageTransitionManager";

// The landing page ships in the main bundle so its entrance starts at once.
import WebLayout from "./layouts/WebLayout";
import Home from "./pages/Home";

// Other pages load on demand
const About = lazy(() => import("./pages/About"));
const ProjectComponent = lazy(
  () => import("./components/projects/ProjectComponent"),
);
const ProjectDetail = lazy(() => import("./pages/ProjectDetail"));
const NotFound = lazy(() => import("./pages/NotFound"));

import { ProjectList } from "./utils/ProjectList";

/**
 * BackgroundPrefetcher - Quietly imports other routes after initial load
 * to ensure "load rest in background" behavior.
 */
const BackgroundPrefetcher = () => {
  useEffect(() => {
    // Delay prefetching to prioritize initial page interactivity
    const timer = setTimeout(() => {
      // Prefetch Page Chunks
      import("./pages/About");
      import("./components/projects/ProjectComponent");
      import("./pages/ProjectDetail");
    }, 500);
    return () => clearTimeout(timer);
  }, []);
  return null;
};

// Blank while a page chunk loads: no text ahead of the page's own entrance.
const LoadingFallback = () => <div className="w-full h-screen bg-black" />;

function App() {
  return (
    <BrowserRouter>
      <PageTransitionManager>
        <Suspense fallback={<LoadingFallback />}>
          <BackgroundPrefetcher />
          <Routes>
            <Route path="/" element={<WebLayout />}>
              <Route index element={<Home />} />
              <Route path="about" element={<About />} />
              <Route
                path="projects"
                element={<ProjectComponent projectList={ProjectList} />}
              />
              <Route path="projects/:projectName" element={<ProjectDetail />} />
            </Route>
            <Route path="404" element={<NotFound />} />
            {/* Any unknown path lands on /404, which the server answers with a real 404 status. */}
            <Route path="*" element={<Navigate to="/404" replace />} />
          </Routes>
        </Suspense>
      </PageTransitionManager>
    </BrowserRouter>
  );
}

export default App;
