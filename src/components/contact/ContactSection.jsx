import React, { useRef } from "react";
import { motion } from "framer-motion";
import { useReveal } from "../../hooks/useReveal";
import { EASE_INOUT } from "../../utils/motion";
import { FaEnvelope, FaLinkedin, FaGithub, FaDownload } from "react-icons/fa";
import resumePdf from "../../assets/Resume.pdf";

function ContactSection({ theme = "default" }) {
  const isEmerald = theme === "emerald";
  const containerRef = useRef(null);

  useReveal(containerRef);

  return (
    <section
      id="contact"
      ref={containerRef}
      data-shape
      className="pt-20 md:pt-28 pb-6 md:pb-8 relative overflow-hidden"
    >
      <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6">
        <div className="text-center">
          <h2 data-reveal="head" className="text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4 md:mb-6 font-display">
            Get In Touch
          </h2>

          <p data-reveal="item" className="text-base sm:text-lg md:text-xl text-gray-300 mb-12 md:mb-16 max-w-2xl mx-auto font-body">
            Open to full-time roles and select freelance work — the fastest
            way to reach me is directly below.
          </p>

          <div data-reveal="item" className="flex flex-wrap items-center justify-center gap-4 md:gap-6">
            <motion.a
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              href={resumePdf}
              download="Ayush_Patel_Resume.pdf"
              className="flex items-center space-x-3 px-6 py-3 md:px-8 md:py-4 border-2 border-white rounded-full text-white hover:bg-white hover:text-blue-900 transition-colors duration-300 text-base md:text-lg cursor-pointer"
            >
              <FaDownload className="w-5 h-5 md:w-6 md:h-6" />
              <span className="font-ui">Download Resume</span>
            </motion.a>

            <div className="flex space-x-3 md:space-x-4">
              <motion.a
                whileHover={{
                  scale: 1.1,
                  rotate: 360,
                  borderColor: isEmerald
                    ? "rgba(16, 185, 129, 0.8)"
                    : "rgba(147, 51, 234, 0.8)",
                  boxShadow: isEmerald
                    ? "0 0 20px rgba(16, 185, 129, 0.4)"
                    : "0 0 20px rgba(147, 51, 234, 0.4)",
                }}
                transition={{ duration: 0.6, ease: EASE_INOUT }}
                href="mailto:ayushptl1810@gmail.com"
                className="w-12 h-12 md:w-14 md:h-14 border-2 border-white rounded-full flex items-center justify-center text-white hover:bg-white hover:text-blue-900 cursor-pointer"
                aria-label="Email"
              >
                <FaEnvelope className="w-5 h-5 md:w-6 md:h-6" />
              </motion.a>
              <motion.a
                whileHover={{
                  scale: 1.1,
                  rotate: 360,
                  borderColor: isEmerald
                    ? "rgba(16, 185, 129, 0.8)"
                    : "rgba(147, 51, 234, 0.8)",
                  boxShadow: isEmerald
                    ? "0 0 20px rgba(16, 185, 129, 0.4)"
                    : "0 0 20px rgba(147, 51, 234, 0.4)",
                }}
                transition={{ duration: 0.6, ease: EASE_INOUT }}
                href="https://www.linkedin.com/in/ayushptl1810/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 md:w-14 md:h-14 border-2 border-white rounded-full flex items-center justify-center text-white hover:bg-white hover:text-blue-900 cursor-pointer"
                aria-label="LinkedIn"
              >
                <FaLinkedin className="w-5 h-5 md:w-6 md:h-6" />
              </motion.a>
              <motion.a
                whileHover={{
                  scale: 1.1,
                  rotate: 360,
                  borderColor: isEmerald
                    ? "rgba(16, 185, 129, 0.8)"
                    : "rgba(147, 51, 234, 0.8)",
                  boxShadow: isEmerald
                    ? "0 0 20px rgba(16, 185, 129, 0.4)"
                    : "0 0 20px rgba(147, 51, 234, 0.4)",
                }}
                transition={{ duration: 0.6, ease: EASE_INOUT }}
                href="https://github.com/ayushptl1810"
                target="_blank"
                rel="noopener noreferrer"
                className="w-12 h-12 md:w-14 md:h-14 border-2 border-white rounded-full flex items-center justify-center text-white hover:bg-white hover:text-blue-900 cursor-pointer"
                aria-label="GitHub"
              >
                <FaGithub className="w-5 h-5 md:w-6 md:h-6" />
              </motion.a>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

export default ContactSection;
