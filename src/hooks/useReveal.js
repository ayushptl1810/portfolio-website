import { useGSAP } from "@gsap/react";
import { gsap, ScrollTrigger } from "../utils/gsapConfig";
import { GSAP_EASE_OUT } from "../utils/motion";

/**
 * The one section reveal: [data-reveal="head"] rises out of a mask,
 * [data-reveal="item"] follows with a short stagger. Plays once.
 */
export function useReveal(scope) {
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils.toArray("[data-reveal='head']", scope.current).forEach((el) => {
          gsap.fromTo(
            el,
            { yPercent: 100, clipPath: "inset(0% 0% 100% 0%)" },
            {
              yPercent: 0,
              clipPath: "inset(0% 0% -25% 0%)",
              duration: 0.7,
              ease: GSAP_EASE_OUT,
              clearProps: "transform,clipPath",
              scrollTrigger: { trigger: el, start: "top 90%", once: true },
            }
          );
        });

        const items = gsap.utils.toArray("[data-reveal='item']", scope.current);
        if (!items.length) return;
        gsap.set(items, { opacity: 0, y: 22 });
        ScrollTrigger.batch(items, {
          start: "top 92%",
          once: true,
          onEnter: (batch) =>
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 0.6,
              stagger: 0.04,
              ease: GSAP_EASE_OUT,
              overwrite: true,
              clearProps: "transform,opacity",
            }),
        });
      });
    },
    { scope }
  );
}
