import React, { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import FluidMenu from "../components/shared/FluidMenu";
import ParticleFace from "../components/hero/ParticleFace";
import Footer from "../components/shared/Footer";
import { useScrollToTop } from "../hooks/useScrollToTop";

function WebLayout() {
  useScrollToTop();
  const { pathname } = useLocation();

  // On client-side route change, move focus to the main landmark so screen
  // readers announce the new page and keyboard users land at its start.
  // Delayed so the page-transition curtain finishes first.
  useEffect(() => {
    const id = setTimeout(() => {
      document
        .getElementById("app-content")
        ?.focus({ preventScroll: true });
    }, 900);
    return () => clearTimeout(id);
  }, [pathname]);

  return (
    <div className="w-full relative min-h-screen">
      <a
        href="#app-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded focus:bg-white focus:text-black focus:font-ui"
      >
        Skip to main content
      </a>
      <div className="fixed inset-0 z-0 pointer-events-none">
        {/* still colour wash; all background motion is the particle field */}
        <div className="absolute inset-0 bg-black bg-[radial-gradient(ellipse_at_20%_10%,rgba(88,28,135,0.28),transparent_55%),radial-gradient(ellipse_at_85%_90%,rgba(30,58,138,0.24),transparent_55%)]" />
      </div>
      <ParticleFace />

      <main
        id="app-content"
        tabIndex={-1}
        className="relative z-10 outline-none"
      >
        {/* here, not above the layout, so the particles stay up while a page loads */}
        <Suspense fallback={<div className="h-screen" />}>
          <Outlet />
        </Suspense>
      </main>
      <div className="relative z-10">
        <Footer theme="purple" basePath="" />
      </div>

      <div id="app-menu">
        <FluidMenu basePath="" />
      </div>
    </div>
  );
}

export default WebLayout;
