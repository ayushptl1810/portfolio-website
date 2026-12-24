import React, { useState, useEffect, useRef } from "react";
import { usePageSEO } from "../hooks/usePageSEO";
import { STATIC_PAGE_META } from "../utils/seoDefaults";
import { motion } from "framer-motion";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "../utils/gsapConfig";
import { EASE_OUT } from "../utils/motion";
import PersonalIdentityPanel from "../components/about/PersonalIdentityPanel";
import SoftSkillsPanel from "../components/about/SoftSkillsPanel";
import CurrentStatusPanel from "../components/about/CurrentStatusPanel";
import QuickFactsPanel from "../components/about/QuickFactsPanel";
import PersonalPassionsPanel from "../components/about/PersonalPassionsPanel";
import IncomingTransition from "../transitions/IncomingTransition";

const About = () => {
  const [activePanel, setActivePanel] = useState(null);
  const containerRef = useRef(null);

  usePageSEO(STATIC_PAGE_META.about.title, STATIC_PAGE_META.about.description);

  const panels = [
    {
      id: "personal",
      component: PersonalIdentityPanel,
      title: "Personal Identity",
    },
    { id: "skills", component: SoftSkillsPanel, title: "Core Skills" },
    { id: "status", component: CurrentStatusPanel, title: "Current Status" },
  ];

  return (
    <>
      <IncomingTransition />
      <section
        ref={containerRef}
        data-page-shape="3"
        className="w-full min-h-screen pt-20 md:pt-28 pb-8 relative overflow-hidden"
      >
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          {/* Section Header */}
          <motion.div
            className="text-center mb-12 md:mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-6 font-display">
              About Me
            </h1>
            <div className="h-1 w-24 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full mx-auto mb-6" />
            <p className="text-base sm:text-lg text-gray-300 max-w-3xl mx-auto font-body">
              Building learning systems that hold up when conditions change
            </p>
          </motion.div>

          {/* Quantum Identity Matrix */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8">
            {/* Left Panel */}
            <motion.div
              className="lg:col-span-1 flex flex-col h-full"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.8, ease: EASE_OUT }}
            >
              <div className="flex-1 flex flex-col gap-6 md:gap-8">
                <PersonalIdentityPanel
                  role="AI Engineer & Researcher"
                  links={{
                    spotify:
                      "https://open.spotify.com/user/31xc7fhc4lr4asucvkoopjpc3ete",
                    instagram: "https://www.instagram.com/ayus_hpatel05/",
                    whatsapp: "https://wa.me/917208494565",
                  }}
                />

                {/* Education Container */}
                <motion.div
                  className="relative bg-zinc-950/70 backdrop-blur-md border border-white/10 rounded-2xl p-8 shadow-xl transition-all duration-300 flex-1 flex flex-col justify-center"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  whileHover={{
                    scale: 1.03,
                    borderColor: "rgba(147, 51, 234, 0.5)",
                    boxShadow: "0 25px 50px -12px rgba(147, 51, 234, 0.25)",
                  }}
                >
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/10 to-blue-500/10 opacity-0 hover:opacity-100 transition-opacity duration-300" />
                  <div className="relative z-10">
                    <div className="text-center mb-4">
                      <h4 className="text-xl font-bold text-white font-display">
                        Education
                      </h4>
                    </div>
                    <div className="space-y-4">
                      <div className="text-left">
                        <div className="flex items-start justify-between mb-1">
                          <h5 className="text-white font-semibold text-sm font-ui">
                            IIT Madras
                          </h5>
                          <span className="text-purple-400 text-xs font-mono bg-purple-400/10 px-2 py-1 rounded font-ui">
                            CGPA: 7.72
                          </span>
                        </div>
                        <p className="text-blue-400 text-xs font-medium mb-1 font-body">
                          BS in Data Science • 2023 - Present
                        </p>
                      </div>
                      <div className="h-px bg-white/10 my-6" />
                      <div className="text-left">
                        <div className="flex items-start justify-between mb-1">
                          <h5 className="text-white font-semibold text-sm font-ui">
                            Dwarkadas J. Sanghvi College
                          </h5>
                          <span className="text-green-400 text-xs font-mono bg-green-400/10 px-2 py-1 rounded font-ui">
                            CGPA: 9.24
                          </span>
                        </div>
                        <p className="text-blue-400 text-xs font-medium mb-1 font-body">
                          BTech CSE (Data Science) • 2023 - Present
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 pt-3 border-t border-white/10">
                      <div className="flex items-center justify-center space-x-2">
                        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
                        <span className="text-green-400 text-xs font-medium font-ui">
                          Currently Enrolled
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent"
                      animate={{ y: ["-100%", "100%"] }}
                      transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "linear",
                      }}
                    />
                  </div>
                </motion.div>
              </div>
            </motion.div>

            {/* Center - Main About Me Content */}
            <motion.div
              className="lg:col-span-1 flex items-stretch"
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.8, ease: EASE_OUT }}
            >
              <motion.div
                className="relative bg-zinc-950/70 backdrop-blur-md border border-white/10 rounded-2xl p-6 md:p-8 shadow-xl transition-all duration-300 w-full flex flex-col justify-center"
                whileHover={{
                  scale: 1.03,
                  borderColor: "rgba(147, 51, 234, 0.5)",
                  boxShadow: "0 25px 50px -12px rgba(147, 51, 234, 0.25)",
                }}
              >
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-purple-500/10 to-blue-500/10 opacity-0 hover:opacity-100 transition-opacity duration-300" />
                <div className="relative z-10">
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-white font-display">
                      About Me
                    </h3>
                  </div>
                  <div className="space-y-4 text-gray-300 text-sm leading-relaxed font-body max-w-prose mx-auto">
                    <p>
                      Hi, I'm Ayush. I'm a final-year Computer Science (Data
                      Science) student at DJ Sanghvi in Mumbai, doing a BS in
                      Data Science at IIT Madras alongside it, and I spend most
                      of my time on AI research.
                    </p>
                    <p>
                      I work on learning systems that have to keep working after
                      the conditions they were trained under change: a new task
                      that makes a model forget the old one, or a system that
                      looked perfect in simulation and falls apart in the real
                      world. The question underneath it all: which parts of a
                      learning system are actually doing the work, and what
                      happens to them when the ground shifts?
                    </p>
                    <p>
                      Most of my research is about forgetting. FAF-R, my method
                      now under review at Neural Networks (Elsevier), protects
                      what a model already knows by training only the parts a new
                      task needs. I've also built a pipeline where an LLM proposes
                      reward rules for federated learning and formal solvers check
                      that no participant can game them, and my first paper
                      detected hunger blindness in neurodivergent people from a
                      single EEG channel. I learn most things the same way: by
                      building them.
                    </p>
                  </div>
                </div>
                <div className="absolute inset-0 rounded-2xl overflow-hidden pointer-events-none">
                  <motion.div
                    className="absolute inset-0 bg-gradient-to-b from-transparent via-white/5 to-transparent"
                    animate={{ y: ["-100%", "100%"] }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: "linear",
                    }}
                  />
                </div>
              </motion.div>
            </motion.div>

            {/* Right Panel */}
            <motion.div
              className="lg:col-span-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-6 md:gap-8"
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.8, ease: EASE_OUT }}
            >
              {panels.slice(1).map((panel) => (
                <div
                  key={panel.id}
                  onMouseEnter={() => setActivePanel(panel.id)}
                  onMouseLeave={() => setActivePanel(null)}
                >
                  <panel.component isActive={activePanel === panel.id} />
                </div>
              ))}
            </motion.div>
          </div>

          {/* Bottom Row */}
          <motion.div
            className="mt-12 md:mt-16 grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8"
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease: EASE_OUT }}
          >
            <QuickFactsPanel isActive={activePanel === "facts"} />
            <PersonalPassionsPanel isActive={activePanel === "passions"} />
          </motion.div>

          {/* Back to Home Button */}
          <div className="text-center mt-12 md:mt-16">
            <motion.button
              type="button"
              onClick={() => {
                if (window.triggerPageTransition) {
                  window.triggerPageTransition("/");
                } else {
                  window.location.href = "/";
                }
              }}
              className="inline-flex items-center space-x-3 px-6 py-3 md:px-8 md:py-4 border-2 border-white rounded-full text-white hover:bg-white hover:text-blue-900 transition-colors duration-300 text-base md:text-lg cursor-pointer"
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.98 }}
            >
              <span className="font-ui">Back to Home</span>
            </motion.button>
          </div>
        </div>
      </section>
    </>
  );
};

export default About;
