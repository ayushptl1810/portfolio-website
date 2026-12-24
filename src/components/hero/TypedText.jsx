import { useEffect, useRef } from "react";

const GLYPHS = "#%&@*+=-:<>/\\01";
const SPEED = 35; // ms per letter

/**
 * Typewriter with scrambled characters at the cursor. The full text reserves
 * the space (no layout shift) and is what screen readers get.
 */
const TypedText = ({ text, delay = 0, className = "" }) => {
  const done = useRef(null);
  const noise = useRef(null);
  const rest = useRef(null);

  useEffect(() => {
    const show = (typed, scramble) => {
      done.current.textContent = text.slice(0, typed);
      noise.current.textContent = scramble;
      rest.current.textContent = text.slice(typed + scramble.length);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      show(text.length, "");
      return;
    }
    let frame;
    const start = performance.now() + delay;
    const tick = (now) => {
      const typed = Math.max(0, Math.min(text.length, Math.floor((now - start) / SPEED)));
      const tail = now < start ? 0 : Math.min(3, text.length - typed);
      let scramble = "";
      for (let i = 0; i < tail; i++) {
        scramble += text[typed + i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      show(typed, scramble);
      if (typed < text.length) frame = requestAnimationFrame(tick);
    };
    show(0, "");
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, delay]);

  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {/* styles sit on the typed part only: a text gradient would paint hidden letters */}
        <span className={className}>
          <span ref={done} />
          <span ref={noise} />
        </span>
        {/* untyped remainder, invisible: keeps line wrapping stable */}
        <span ref={rest} className="opacity-0">
          {text}
        </span>
      </span>
    </>
  );
};

export default TypedText;
