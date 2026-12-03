import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "../../utils/gsapConfig";
import { FiArrowUpRight } from "react-icons/fi";
import { EXPERIENCE, ACHIEVEMENTS } from "./experienceTimelineData";
import { GSAP_EASE_OUT, GSAP_EASE_INOUT } from "../../utils/motion";

// One main line runs down the centre of the page (down the left edge on
// mobile). Achievements are points on it, text on the left. Internships fork
// off to the right at their start and rejoin at their end; an ongoing one
// never rejoins and runs on to "Today". Rows are evenly spaced, not
// time-scaled, and only internship starts/ends show a date.

const MAIN_X = 8; // x of the main line inside the rail
const LANE = 26; // horizontal gap between lanes
const EVENT_Y = 34; // y of the event point inside a row (aligned to the first text line)
const CURVE = 30; // vertical length of the fork/join curve
const MAIN = "rgba(240, 226, 191, 0.35)";
const GOLD = "#e8b563";
const CREAM = "#f0e2bf";

const fmt = (ym) => {
  const [y, m] = ym.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1)).toLocaleString("en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

// Lanes: earlier-ending branches sit closer to the main line, ongoing ones
// outermost, so a rejoining branch never crosses a branch that's still open.
// ponytail: one lane per internship forever — reuse freed lanes if the list grows past ~4.
const lanes = new Map(
  [...EXPERIENCE]
    .sort((a, b) => ((a.end ?? "9999") < (b.end ?? "9999") ? -1 : 1))
    .map((x, i) => [x, MAIN_X + LANE * (i + 1)])
);
const RAIL_W = MAIN_X + LANE * EXPERIENCE.length + 8;

// One chronological stream; within the same month: end, then start, then achievement.
const ORDER = { end: 0, start: 1, win: 2 };
const events = [
  ...EXPERIENCE.flatMap((x) => [
    { kind: "start", date: x.start, x },
    ...(x.end ? [{ kind: "end", date: x.end, x }] : []),
  ]),
  ...ACHIEVEMENTS.map((a) => ({ kind: "win", date: a.date, a })),
].sort((p, q) =>
  p.date === q.date ? ORDER[p.kind] - ORDER[q.kind] : p.date < q.date ? -1 : 1
);

const active = new Set();
const rows = events.map((e) => {
  const through = [...active].filter((x) => x !== e.x);
  if (e.kind === "start") active.add(e.x);
  if (e.kind === "end") active.delete(e.x);
  return { ...e, through };
});
const stillOpen = [...active];

const Line = ({ x, y1 = 0, y2 = "100%", color = GOLD }) => (
  <line x1={x} x2={x} y1={y1} y2={y2} stroke={color} strokeWidth="1.5" strokeLinecap="square" />
);
const Curve = ({ x1, y1, x2, y2 }) => (
  <path
    d={`M${x1} ${y1} C${x1} ${(y1 + y2) / 2} ${x2} ${(y1 + y2) / 2} ${x2} ${y2}`}
    fill="none"
    stroke={GOLD}
    strokeWidth="1.5"
  />
);

function Rail({ row }) {
  const lx = row?.x && lanes.get(row.x);
  return (
    <svg
      aria-hidden="true"
      className="xp-rail absolute top-0 h-full overflow-visible left-0 md:left-[calc(50%-var(--mx))]"
      width={RAIL_W}
    >
      {/* main line: full height, except on the Today row where it stops */}
      <Line x={MAIN_X} y2={row ? "100%" : EVENT_Y} color={MAIN} />

      {!row && (
        <>
          {/* Today: open branches stop here, still separate from the main line */}
          {stillOpen.map((x) => (
            <g key={x.org}>
              <Line x={lanes.get(x)} y2={EVENT_Y} />
              <circle cx={lanes.get(x)} cy={EVENT_Y} r="3.5" fill={GOLD} className="xp-live" />
            </g>
          ))}
          <circle cx={MAIN_X} cy={EVENT_Y} r="3.5" fill="rgba(240, 226, 191, 0.7)" />
        </>
      )}

      {row?.through.map((x) => (
        <Line key={x.org} x={lanes.get(x)} />
      ))}

      {row?.kind === "start" && (
        <>
          <Curve x1={MAIN_X} y1={EVENT_Y} x2={lx} y2={EVENT_Y + CURVE} />
          <Line x={lx} y1={EVENT_Y + CURVE} />
          <circle cx={MAIN_X} cy={EVENT_Y} r="4.5" fill="#0b0a14" stroke={GOLD} strokeWidth="1.5" />
        </>
      )}

      {row?.kind === "end" && (
        <>
          <Line x={lx} y2={EVENT_Y - CURVE} />
          <Curve x1={lx} y1={EVENT_Y - CURVE} x2={MAIN_X} y2={EVENT_Y} />
          <circle cx={MAIN_X} cy={EVENT_Y} r="3.5" fill={GOLD} />
        </>
      )}

      {row?.kind === "win" && <circle cx={MAIN_X} cy={EVENT_Y} r="3.5" fill={CREAM} />}
    </svg>
  );
}

// Same as the rest of the home page: play scrolling down, reverse scrolling back up.
const REVERSIBLE = "play none none reverse";

const eyebrow = "font-ui text-[0.72rem] tracking-[0.18em] uppercase leading-4";
const desc = "font-body text-base leading-relaxed text-[#b9b6c6] mt-3";
// Mobile: one column right of the rail. Desktop: two halves split by the main line;
// the right half also clears the internship lanes.
const left = "md:pr-10 md:text-right";
const right = "md:col-start-2 md:pl-[var(--lanes)]";

export default function ExperienceTimeline() {
  const rootRef = useRef(null);

  // Each row's slice of the rail is unclipped top-to-bottom as it scrolls
  // through (scrubbed: grows on the way down, retracts on the way up); its
  // text slides in from its own side at the same start point and reverses
  // when scrolled back above it, so text and line come and go together.
  // Everything stays fully visible without JS or with reduced motion.
  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        gsap.from(".xp-head > *", {
          y: 24,
          autoAlpha: 0,
          stagger: 0.08,
          duration: 0.8,
          ease: GSAP_EASE_OUT,
          scrollTrigger: { trigger: ".xp-head", start: "top 85%", toggleActions: REVERSIBLE },
        });

        gsap.utils.toArray(".xp-row").forEach((li) => {
          gsap.fromTo(
            li.querySelector(".xp-rail"),
            // -1% overscan keeps the square line caps, which bridge the seam between rows
            { clipPath: "inset(-1% 0% 100% 0%)" },
            {
              clipPath: "inset(-1% 0% -1% 0%)",
              ease: "none",
              scrollTrigger: { trigger: li, start: "top 75%", end: "bottom 75%", scrub: 0.4 },
            }
          );
          const text = li.querySelector(".xp-text");
          // Scrubbed like the rail so it reverses in lockstep when scrolling up.
          gsap.from(text, {
            x: text.classList.contains("xp-from-left") ? -28 : 28,
            autoAlpha: 0,
            ease: GSAP_EASE_OUT,
            scrollTrigger: { trigger: li, start: "top 75%", end: "top 50%", scrub: 0.4 },
          });
        });

        gsap.from(".xp-horizon", {
          scaleX: 0,
          duration: 1.2,
          ease: GSAP_EASE_INOUT,
          scrollTrigger: { trigger: ".xp-horizon", start: "top 85%", toggleActions: REVERSIBLE },
        });
      });
    },
    { scope: rootRef }
  );

  const rowCls = "xp-row relative grid md:grid-cols-2 pl-[var(--rail)] md:pl-0";
  const vars = {
    "--mx": `${MAIN_X}px`,
    "--rail": `${RAIL_W + 16}px`,
    "--lanes": `${RAIL_W - MAIN_X + 16}px`,
    paddingTop: EVENT_Y - 8, // first text line sits on the event point
  };

  return (
    <section
      ref={rootRef}
      aria-labelledby="experience-heading"
      // Small vertical padding: the neighbouring sections already bring 112px each.
      className="relative py-4 md:py-6 text-[#f3f1ec]"
    >
      <div className="mx-auto max-w-[74rem] px-[clamp(1.5rem,5vw,3rem)]">
        <div className="xp-head md:text-center mb-12 md:mb-20">
          <p className="font-ui text-[0.72rem] tracking-[0.22em] uppercase text-[#8a8697] mb-3.5">
            Where I've spent my time
          </p>
          <h2
            id="experience-heading"
            className="font-display font-semibold text-[clamp(2rem,4vw,3rem)]"
          >
            Experience &amp; <em className="font-normal text-[#b9b6c6]">Achievements</em>
          </h2>
        </div>

        <ol>
          {rows.map((row) => (
            <li
              key={`${row.kind}-${row.x?.org ?? row.a.event}`}
              className={`${rowCls} ${row.kind === "end" ? "pb-10" : "pb-14"}`}
              style={vars}
            >
              <Rail row={row} />
              {row.kind === "win" && (
                <div className={`xp-text xp-from-left ${left}`}>
                  <p className={`${eyebrow} text-[#f0e2bf]/80`}>
                    <span className="text-[#8a8697]">{fmt(row.date)} · </span>
                    {row.a.result}
                  </p>
                  <h3 className="font-display font-bold text-xl md:text-2xl mt-2 leading-tight">
                    {row.a.link ? (
                      <a
                        href={row.a.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline decoration-[#e8b563]/40 underline-offset-4 hover:decoration-[#e8b563] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#e8b563] rounded-sm transition-[text-decoration-color] duration-200"
                      >
                        {row.a.event}
                        <FiArrowUpRight aria-hidden="true" className="inline ml-1 -mt-1 w-[0.8em] h-[0.8em] text-[#e8b563]" />
                        <span className="sr-only"> (opens in new tab)</span>
                      </a>
                    ) : (
                      row.a.event
                    )}
                  </h3>
                  {row.a.venue && (
                    <p className="font-ui !font-medium text-sm text-[#b9b6c6] mt-1">
                      {row.a.venue}
                    </p>
                  )}
                  <p className={`${desc} max-w-[58ch] md:ml-auto`}>{row.a.desc}</p>
                </div>
              )}
              {row.kind === "start" && (
                <div className={`xp-text ${right}`}>
                  <p className={`${eyebrow} text-[#e8b563]`}>{fmt(row.date)}</p>
                  <h3 className="font-display font-bold text-2xl md:text-[1.75rem] mt-2 leading-tight">
                    {row.x.org}
                  </h3>
                  <p className="font-ui !font-medium text-sm text-[#b9b6c6] mt-1">
                    {row.x.role}
                  </p>
                  <p className={`${desc} max-w-[58ch]`}>{row.x.desc}</p>
                </div>
              )}
              {row.kind === "end" && (
                <p className={`xp-text ${right} ${eyebrow} text-[#e8b563]`}>
                  {fmt(row.date)}
                  <span className="text-[#8a8697]"> · {row.x.org} wrapped</span>
                </p>
              )}
            </li>
          ))}
          <li
            className="xp-row relative pl-[var(--rail)] md:pl-0"
            style={{ ...vars, paddingTop: EVENT_Y + 18 }}
          >
            {/* the "now" horizon every open line runs into */}
            <div
              aria-hidden="true"
              className="xp-horizon absolute inset-x-0 h-px bg-gradient-to-r from-[#f0e2bf]/45 to-transparent md:from-transparent md:via-[#f0e2bf]/45"
              style={{ top: EVENT_Y }}
            />
            <Rail />
            <p className="xp-text md:text-center font-ui text-[0.72rem] tracking-[0.22em] uppercase text-[#f0e2bf]/80">
              Today
            </p>
          </li>
        </ol>
      </div>

      <style>{`
        .xp-live { animation: xp-breathe 2.4s ease-in-out infinite; }
        @keyframes xp-breathe { 50% { opacity: 0.35; } }
        @media (prefers-reduced-motion: reduce) { .xp-live { animation: none; } }
      `}</style>
    </section>
  );
}
