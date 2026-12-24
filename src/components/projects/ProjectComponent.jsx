import React, { useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useReveal } from "../../hooks/useReveal";
import { EASE_OUT } from "../../utils/motion";
import ProjectCard from "./ProjectCard";
import IncomingTransition from "../../transitions/IncomingTransition";

// Spring, not duration+easing — a fixed-duration tween always looks the
// same regardless of how it's interrupted, which is what reads as
// "mechanical." A spring is driven by physical velocity: it can be
// interrupted and redirected mid-flight and still look continuous, which
// is what actually reads as fluid/effortless rather than choreographed.
const GRID_SPRING = { type: "spring", stiffness: 260, damping: 26, mass: 0.9 };

function ProjectComponent({ ids, projectList = [], theme = "default" }) {
  const isEmerald = theme === "emerald";
  const location = useLocation();
  const navigate = useNavigate();
  const onProjectsPage = location.pathname.includes("/projects");
  const containerRef = useRef(null);

  const dataset =
    !Array.isArray(ids) || ids.length === 0 ?
      projectList
    : projectList.filter((p) => ids.includes(p.id));

  React.useEffect(() => {
    const fromTransition = location.state?.fromTransition;
    if (fromTransition) {
      window.scrollTo({ top: 0, behavior: "auto" });
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // Reveals only the cards present at mount; filter-driven enter/exit/reflow
  // belongs to Framer Motion on the outer wrapper.
  useReveal(containerRef);

  const basePath = "";

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleViewAllProjects = () => {
    if (onProjectsPage) {
      scrollToTop();
    } else {
      if (window.triggerPageTransition) {
        window.triggerPageTransition(`${basePath}/projects`);
      } else {
        navigate(`${basePath}/projects`, {
          state: { fromTransition: true, label: "Projects" },
        });
      }
    }
  };

  const handleBackToHome = () => {
    if (window.triggerPageTransition) {
      window.triggerPageTransition(basePath);
    } else {
      navigate(basePath);
    }
  };

  return (
    <>
      <IncomingTransition />

      <div
        ref={containerRef}
        data-shape
        data-page-shape={onProjectsPage ? 2 : undefined}
        className={`w-full min-h-screen px-4 sm:px-5 md:px-6 pt-20 md:pt-28 ${onProjectsPage ? "pb-8" : "pb-20 md:pb-28"} perspective-1000 overflow-x-hidden`}
      >
        <div className="max-w-7xl mx-auto">
          <div className="mb-12 md:mb-16 text-center">
            {onProjectsPage ?
              <h1 data-reveal="head" className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6 md:mb-8 text-center font-display">
                My Projects
              </h1>
            : <h2 data-reveal="head" className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-6 md:mb-8 text-center font-display">
                My Projects
              </h2>
            }

            <p data-reveal="item" className="text-base sm:text-lg md:text-xl text-gray-300 text-center max-w-3xl mx-auto font-body">
              Here are some of the projects I've built. Each one represents a
              unique challenge and learning experience.
            </p>
          </div>

          <div
            className={`relative grid gap-5 sm:gap-6 grid-cols-1 md:grid-cols-2 ${onProjectsPage ? "lg:grid-cols-3" : ""} place-items-center`}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              {dataset.map((project) => (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={GRID_SPRING}
                  className="project-card-wrapper w-full"
                >
                  <div className="project-card-reveal" data-reveal="item">
                    <ProjectCard project={project} theme={theme} />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          <div data-reveal="item" className="projects-cta text-center mt-8 md:mt-12">
            <motion.button
              type="button"
              onClick={
                onProjectsPage ? handleBackToHome : handleViewAllProjects
              }
              className="inline-flex items-center justify-center gap-3 px-5 py-3 md:px-8 md:py-4 border-2 border-white rounded-full text-white transition-all duration-300 text-base md:text-lg cursor-pointer relative overflow-hidden group"
              whileHover={{
                scale: 1.05,
                rotateZ: 0.5,
                borderColor:
                  isEmerald ?
                    "rgba(16, 185, 129, 0.7)"
                  : "rgba(147, 51, 234, 0.7)",
                boxShadow:
                  isEmerald ?
                    "0 0 30px rgba(16, 185, 129, 0.3)"
                  : "0 0 30px rgba(147, 51, 234, 0.3)",
              }}
              whileTap={{ scale: 0.98 }}
            >
              <motion.div
                className={`absolute inset-0 bg-gradient-to-r ${
                  isEmerald ?
                    "from-emerald-500/20 to-cyan-500/20"
                  : "from-purple-500/20 to-blue-500/20"
                } rounded-full`}
                initial={{ scale: 0, opacity: 0 }}
                whileHover={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
              />

              <span className="relative z-10 font-ui whitespace-nowrap">
                {onProjectsPage ? "Back to Home" : "View All Projects"}
              </span>
            </motion.button>
          </div>
        </div>
      </div>
    </>
  );
}

export default ProjectComponent;
