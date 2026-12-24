import { useEffect, useState, useRef } from "react";
import { FaGithub, FaLinkedin, FaEnvelope, FaDownload } from "react-icons/fa";
import { motion } from "framer-motion";
import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "../../utils/gsapConfig";
import { GSAP_EASE_INOUT, EASE_INOUT } from "../../utils/motion";
import TypedText from "../hero/TypedText";
import resumePdf from "../../assets/Resume.pdf";
function HeroComponent() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const containerRef = useRef(null);
  const leftContentRef = useRef(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mediaQuery.matches);
    update();
    mediaQuery.addEventListener?.("change", update);
    return () => mediaQuery.removeEventListener?.("change", update);
  }, []);

  useGSAP(
    () => {
      if (reducedMotion) return;

      // 2. Scroll exit for the text; the particle layer handles the portrait
      const tlScroll = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1,
        },
      });

      tlScroll.to(
        leftContentRef.current,
        {
          y: -100,
          opacity: 0,
          ease: GSAP_EASE_INOUT,
        },
        0,
      );

    },
    { scope: containerRef, dependencies: [reducedMotion] },
  );

  return (
    <>
      <div
        ref={containerRef}
        className="w-full min-h-svh md:min-h-screen flex flex-col justify-center md:justify-start md:flex-row overflow-hidden relative"
      >
        {/* Text Content Left Side */}
        <motion.div
          ref={leftContentRef}
          className="w-full md:w-1/2 [@media(max-height:500px)]:!w-full flex flex-col items-start justify-center px-6 md:pl-10 lg:pl-20 text-white py-12 md:py-0 [@media(max-height:500px)]:!py-4 relative z-10"
        >
          {/* Greeting */}
          <div className="flex items-center mb-6">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold font-display">
              <TypedText text="Hey! I'm Ayush" delay={0} />
            </h1>
          </div>

          {/* Professional Role with Gradient */}
          <div className="mb-8">
            <p className="text-4xl sm:text-5xl md:text-4xl lg:text-6xl leading-tight font-bold font-display">
              <TypedText
                text="AI Engineer & Researcher"
                delay={600}
                className="bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent"
              />
            </p>
          </div>

          {/* Welcome Message */}
          <p className="text-xl sm:text-2xl text-gray-300 mb-3 font-body">
            <TypedText text="Welcome to My Sanctuary!" delay={1100} />
          </p>
          <p className="text-base sm:text-xl text-gray-400 mb-10 font-body">
            <TypedText text="Based in Mumbai, India." delay={1500} />
          </p>

          {/* Connect Section */}
          <div className="flex flex-wrap items-center gap-4 md:gap-8">
            <div className="hero-slide" style={{ animationDelay: "0.7s" }}>
            <motion.a
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              href={resumePdf}
              download="Ayush_Patel_Resume.pdf"
              aria-label="Download résumé (PDF)"
              className="flex items-center space-x-3 whitespace-nowrap px-6 py-3 md:px-8 md:py-4 border-2 border-white rounded-full text-white hover:bg-white hover:text-blue-900 transition-colors duration-300 text-base md:text-lg cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
            >
              <FaDownload aria-hidden="true" className="w-6 h-6 md:w-7 md:h-7" />
              <span className="font-ui">Download Resume</span>
            </motion.a>
            </div>

            {/* Social Icons */}
            <div className="flex gap-3 md:gap-5">
              <div className="hero-slide" style={{ animationDelay: "0.8s" }}>
              <motion.a
                whileHover={{
                  scale: 1.1,
                  rotate: 360,
                  borderColor: "rgba(147, 51, 234, 0.8)",
                  boxShadow: "0 0 20px rgba(147, 51, 234, 0.4)",
                }}
                animate={{ rotate: 0 }}
                transition={{
                  duration: 0.6,
                  ease: EASE_INOUT,
                  rotate: { duration: 0.6, ease: EASE_INOUT },
                }}
                href="https://github.com/ayushptl1810"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub profile"
                className="w-12 h-12 md:w-16 md:h-16 border-2 border-white rounded-full flex items-center justify-center text-white hover:bg-white hover:text-blue-900 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                <FaGithub aria-hidden="true" className="w-6 h-6 md:w-8 md:h-8" />
              </motion.a>
              </div>
              <div className="hero-slide" style={{ animationDelay: "0.9s" }}>
              <motion.a
                whileHover={{
                  scale: 1.1,
                  rotate: 360,
                  borderColor: "rgba(59, 130, 246, 0.8)",
                  boxShadow: "0 0 20px rgba(59, 130, 246, 0.4)",
                }}
                animate={{ rotate: 0 }}
                transition={{
                  duration: 0.6,
                  ease: EASE_INOUT,
                  rotate: { duration: 0.6, ease: EASE_INOUT },
                }}
                href="https://www.linkedin.com/in/ayushptl1810/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn profile"
                className="w-12 h-12 md:w-16 md:h-16 border-2 border-white rounded-full flex items-center justify-center text-white hover:bg-white hover:text-blue-900 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                <FaLinkedin aria-hidden="true" className="w-6 h-6 md:w-8 md:h-8" />
              </motion.a>
              </div>
              <div className="hero-slide" style={{ animationDelay: "1.0s" }}>
              <motion.a
                whileHover={{
                  scale: 1.1,
                  rotate: 360,
                  borderColor: "rgba(147, 51, 234, 0.8)",
                  boxShadow: "0 0 20px rgba(147, 51, 234, 0.4)",
                }}
                animate={{ rotate: 0 }}
                transition={{
                  duration: 0.6,
                  ease: EASE_INOUT,
                  rotate: { duration: 0.6, ease: EASE_INOUT },
                }}
                href="mailto:ayushptl1810@gmail.com"
                aria-label="Email Ayush"
                className="w-12 h-12 md:w-16 md:h-16 border-2 border-white rounded-full flex items-center justify-center text-white hover:bg-white hover:text-blue-900 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black"
              >
                <FaEnvelope aria-hidden="true" className="w-6 h-6 md:w-8 md:h-8" />
              </motion.a>
              </div>
            </div>
          </div>
        </motion.div>

        {/* The particle layer draws the portrait over this box; phones (narrow or short) have none */}
        <div
          id="face-slot"
          className="hidden md:flex [@media(max-height:500px)]:!hidden w-1/2 h-screen items-end justify-center"
        >
          <img src="/face.webp" alt="" className="face-fallback max-h-[90%] max-w-full" />
        </div>
      </div>
    </>
  );
}

export default HeroComponent;
