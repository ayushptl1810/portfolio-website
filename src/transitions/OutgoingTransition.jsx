import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ANIMATION_TIMING } from "./transitionTypes";
import { EASE_OUT } from "../utils/motion";

function OutgoingTransition({ isActive, label, onComplete }) {
  return (
    <AnimatePresence>
      {isActive && (
        <>
          {/* Circular expansion cover - from top-left */}
          <motion.div
            key="outgoing-cover"
            className="fixed inset-0 z-[60] bg-black"
            initial={{
              clipPath: "circle(0% at 1.5rem 1.5rem)",
            }}
            animate={{
              clipPath: "circle(160% at 1.5rem 1.5rem)",
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: ANIMATION_TIMING.OUTGOING_DURATION,
              ease: ANIMATION_TIMING.EASING,
            }}
            onAnimationComplete={(finished) => {
              // this also fires for the exit fade, which would navigate twice
              if (finished.opacity === 0) return;
              // Hold for a moment, then complete
              setTimeout(() => {
                onComplete();
              }, ANIMATION_TIMING.HOLD_DURATION);
            }}
          />

          {/* Label display */}
          <motion.div
            key="outgoing-label"
            className="fixed inset-0 z-[61] flex items-center justify-center pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: ANIMATION_TIMING.LABEL_FADE_DURATION,
              delay: 0.15,
              ease: EASE_OUT,
            }}
          >
            <span className="transition-label text-white text-[4rem] font-bold font-display">
              {label}
            </span>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default OutgoingTransition;
