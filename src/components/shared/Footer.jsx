import React from "react";
import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";
import { useNavigate, useLocation } from "react-router-dom";

const Footer = ({ theme = "purple", basePath = "" }) => {
  const isEmerald = theme === "emerald";
  const accentColor = isEmerald ? "text-emerald-400" : "text-purple-400";
  // Increased opacity from /10 to /20 for better visibility
  const borderColor = isEmerald ? "border-emerald-500/20" : "border-purple-500/20";
  const hoverColor = isEmerald ? "hover:text-emerald-300" : "hover:text-purple-300";
  const navigate = useNavigate();
  const location = useLocation();
  // Pages ending in a "Back to Home" button sit 40px above the footer (8px here + their 32px padding).
  const tight = ["/about", "/projects"].includes(location.pathname.replace(/\/$/, ""));

  const handleContactClick = () => {
    const homePath = basePath || "/";
    const isHome =
      location.pathname === homePath || location.pathname === `${homePath}/`;

    if (isHome) {
      document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
    } else {
      sessionStorage.setItem("scrollToContact", "1");
      if (window.triggerPageTransition) {
        window.triggerPageTransition(homePath);
      } else {
        navigate(homePath);
      }
    }
  };

  return (
    <footer className={`w-full py-8 px-6 md:px-20 border-t ${borderColor} bg-transparent ${tight ? "mt-2" : "mt-24 md:mt-32"}`}>
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        
        {/* Branding & Status */}
        <div className="flex items-center space-x-4">
          <span className={`text-sm font-display font-bold tracking-tight text-white`}>
            Ayush Patel
          </span>
          <span aria-hidden="true" className="h-1 w-1 bg-gray-500 rounded-full" />
          <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">
            AI Engineer & Researcher
          </span>
        </div>

        {/* Minimal Nav */}
        <div className="flex items-center space-x-8">
          <button
            type="button"
            onClick={handleContactClick}
            className={`min-h-11 min-w-11 text-xs font-ui uppercase tracking-widest text-gray-300 ${hoverColor} transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black`}
          >
            Contact
          </button>
          <div className="flex items-center">
            <a href="https://github.com/ayushptl1810" target="_blank" rel="noopener noreferrer" aria-label="GitHub profile" className={`h-11 w-11 flex items-center justify-center text-gray-400 ${hoverColor} transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded`}>
              <FaGithub aria-hidden="true" size={18} />
            </a>
            <a href="https://linkedin.com/in/ayushptl1810" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile" className={`h-11 w-11 flex items-center justify-center text-gray-400 ${hoverColor} transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded`}>
              <FaLinkedin aria-hidden="true" size={18} />
            </a>
            <a href="mailto:ayushptl1810@gmail.com" aria-label="Email Ayush" className={`h-11 w-11 flex items-center justify-center text-gray-400 ${hoverColor} transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded`}>
              <FaEnvelope aria-hidden="true" size={18} />
            </a>
          </div>
        </div>

        {/* Legal */}
        <div className="text-xs font-mono text-gray-500">
          © {new Date().getFullYear()} • MUMBAI, IN
        </div>
      </div>
    </footer>
  );
};

export default Footer;
