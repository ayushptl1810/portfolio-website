import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { usePageSEO } from "../hooks/usePageSEO";
import { EASE_OUT } from "../utils/motion";

/*
 * 404 — a night camp under a dead tree, a castle on the horizon, a hooded
 * figure by the fire and an empty log beside it. Sit on the log (or use the
 * prompt) to rest, which takes you home.
 *
 * The scene is one SVG (viewBox 1600x900, sliced to cover the screen). The
 * figure / fire / empty log sit between x≈600 and x≈1000 so they stay in
 * frame on a phone, where only the middle ~420 units are visible.
 */

const REST_DELAY_MS = 1200;

// Seeded RNG (mulberry32) so the sky and foliage don't reshuffle per render.
function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeStars(count, seed) {
  const rand = seededRandom(seed);
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: rand() * 1600,
    // Denser near the top, thinning toward the horizon haze.
    y: Math.pow(rand(), 1.6) * 560,
    r: 0.5 + rand() * 1.3,
    o: 0.35 + rand() * 0.6,
    twinkle: rand() < 0.35,
    delay: rand() * 6,
    dur: 3 + rand() * 4,
  }));
}

// Leaf masses: clumps of overlapping circles around each limb, in the tree's
// own (unscaled) coordinates. Two tones give the canopy some depth.
const FOLIAGE_CLUMPS = [
  // [cx, cy, spreadX, spreadY, count] — one clump per branch end
  [790, 490, 60, 30, 22],
  [720, 380, 60, 32, 22],
  [740, 240, 65, 35, 24],
  [290, 510, 55, 28, 20],
  [320, 350, 60, 32, 22],
  [380, 225, 65, 35, 24],
  [590, 195, 70, 38, 26],
  [470, 250, 45, 25, 14],
  [650, 300, 40, 22, 14],
  [610, 470, 40, 22, 12],
];

// Tapered branches off the trunk, spread from mid-height up to the crown:
// [x1, y1, ctrlX, ctrlY, x2, y2, baseWidth] in the tree's own coordinates.
const BRANCHES = [
  [530, 600, 620, 560, 790, 500, 10],
  [526, 500, 600, 440, 720, 390, 9],
  [552, 340, 620, 290, 740, 250, 8],
  [482, 580, 400, 540, 290, 520, 9],
  [486, 460, 420, 410, 320, 360, 9],
  [540, 335, 470, 280, 380, 230, 8],
  [556, 336, 565, 270, 590, 200, 8],
  [600, 545, 615, 510, 610, 470, 5],
  [600, 300, 630, 290, 650, 300, 4],
];

function branchPath([x1, y1, cx, cy, x2, y2, w]) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const nx = -(y2 - y1) / len;
  const ny = (x2 - x1) / len;
  const p = (x, y, k) => `${(x + nx * k).toFixed(1)} ${(y + ny * k).toFixed(1)}`;
  return `M${p(x1, y1, w)} Q${p(cx, cy, w * 0.45)} ${x2} ${y2} Q${p(cx, cy, -w * 0.45)} ${p(x1, y1, -w)} Z`;
}

function makeFoliage(seed) {
  const rand = seededRandom(seed);
  return FOLIAGE_CLUMPS.flatMap(([cx, cy, sx, sy, n], c) =>
    Array.from({ length: n }, (_, i) => ({
      id: `${c}-${i}`,
      x: cx + (rand() * 2 - 1) * sx,
      y: cy + (rand() * 2 - 1) * sy,
      r: 9 + rand() * 17,
      back: rand() < 0.35,
    }))
  );
}

const FOLIAGE = makeFoliage(7);

const EMBERS = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  x: 790 + ((i * 37) % 44),
  dx: ((i * 53) % 90) - 45,
  rise: 220 + ((i * 71) % 180),
  delay: (i * 0.47) % 5,
  dur: 3.2 + ((i * 29) % 25) / 10,
  r: 1.2 + ((i * 13) % 10) / 10,
}));

// Castle silhouette: towers as [x, width, top, hasSpire].
const TOWERS = [
  [1010, 34, 470, true],
  [1060, 28, 500, false],
  [1100, 46, 410, true],
  [1160, 30, 455, true],
  [1205, 40, 485, false],
  [1258, 26, 440, true],
];
const CASTLE_BASE = 585;

function Castle() {
  return (
    // Drawn at full size, then shrunk onto the far ridge and filled in the
    // ridge's own colour, so it reads as part of the land, far away.
    <g fill="#060310" transform="translate(1215 580) scale(0.42) translate(-1145 -590)">
      {/* the rise it stands on, sloping away behind the nearer hill */}
      <path d="M700 820 C820 730 920 640 990 592 L1300 592 C1370 640 1470 730 1590 820 Z" />
      {/* curtain wall */}
      <rect x="1000" y="535" width="290" height="70" />
      {Array.from({ length: 15 }, (_, i) => (
        <rect key={i} x={1002 + i * 19.4} y="527" width="10" height="9" />
      ))}
      {TOWERS.map(([x, w, top, spire]) => (
        <g key={x}>
          <rect x={x} y={top} width={w} height={CASTLE_BASE - top} />
          {spire ? (
            <path d={`M${x - 4} ${top} L${x + w / 2} ${top - w * 1.6} L${x + w + 4} ${top} Z`} />
          ) : (
            Array.from({ length: 3 }, (_, i) => (
              <rect key={i} x={x + i * (w / 2.6)} y={top - 8} width={w / 4.5} height="9" />
            ))
          )}
        </g>
      ))}
      {/* a few lit windows, far away */}
      {[
        [1112, 450],
        [1124, 478],
        [1170, 492],
        [1020, 505],
        [1265, 470],
      ].map(([x, y]) => (
        <rect
          key={`${x}-${y}`}
          x={x}
          y={y}
          width="7"
          height="11"
          fill="#f6b25c"
          opacity="0.55"
          className="nf-anim nf-window"
          style={{ animationDelay: `${(x % 7) * 0.6}s` }}
        />
      ))}
    </g>
  );
}

function Tree() {
  return (
    <g fill="#06030b">
      {/* trunk, leaning toward the fire */}
      <path d="M430 790 C455 740 470 690 478 630 C486 560 470 500 488 440 C500 395 520 360 548 330
               L566 342 C545 372 530 410 524 455 C516 515 538 575 530 640 C524 700 540 750 575 792 Z" />
      {/* roots */}
      <path d="M400 795 C430 780 450 770 470 760 L480 790 Z" />
      <path d="M560 760 C590 775 615 785 640 792 L560 795 Z" />
      {/* branches */}
      {BRANCHES.map((b) => (
        <path key={b.join("-")} d={branchPath(b)} />
      ))}
      {/* dense canopy: lighter back layer first, darker leaves over it */}
      {FOLIAGE.filter((f) => f.back).map((f) => (
        <circle key={f.id} cx={f.x} cy={f.y - 10} r={f.r * 1.1} fill="#0a0613" />
      ))}
      {FOLIAGE.filter((f) => !f.back).map((f) => (
        <circle key={f.id} cx={f.x} cy={f.y} r={f.r} />
      ))}
      {/* hanging moss strands */}
      {[
        [300, 532],
        [330, 375],
        [725, 405],
        [795, 512],
        [600, 225],
      ].map(([x, y], i) => (
        <path
          key={x}
          d={`M${x} ${y} q4 ${30 + i * 6} -2 ${55 + i * 8}`}
          stroke="#06030b"
          strokeWidth="2"
          fill="none"
        />
      ))}
    </g>
  );
}

function Log({ x, y, w }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="24" rx="12" fill="#1b0f14" />
      <rect x={x} y={y} width={w} height="7" rx="3.5" fill="#3a1d18" opacity="0.7" />
      <ellipse cx={x + w - 6} cy={y + 12} rx="7" ry="12" fill="#4a2a1e" />
      <ellipse cx={x + w - 6} cy={y + 12} rx="3.5" ry="6" fill="#2a1712" />
    </g>
  );
}

function Fire({ flare }) {
  return (
    <g className={flare ? "nf-flare" : undefined} style={{ transformOrigin: "812px 772px" }}>
      {/* ground light */}
      <ellipse cx="812" cy="782" rx="330" ry="46" fill="url(#nf-groundGlow)" className="nf-anim nf-glow" />
      {/* stones */}
      {[
        [770, 784, 14, 8],
        [792, 790, 13, 7],
        [818, 792, 15, 7],
        [842, 788, 13, 7],
        [858, 781, 11, 7],
        [762, 776, 10, 6],
      ].map(([cx, cy, rx, ry]) => (
        <ellipse key={cx} cx={cx} cy={cy} rx={rx} ry={ry} fill="#1d1420" />
      ))}
      {/* crossed logs */}
      <rect x="768" y="764" width="90" height="11" rx="5" fill="#2a1410" transform="rotate(-14 812 770)" />
      <rect x="768" y="764" width="90" height="11" rx="5" fill="#341a12" transform="rotate(16 812 770)" />
      {/* flames: three layers, each flickering on its own rhythm */}
      <path
        className="nf-anim nf-flame nf-flame-a"
        d="M786 768 C778 740 792 724 796 700 C806 716 802 690 812 668 C820 692 832 704 828 724 C840 716 844 704 842 694 C856 716 852 748 840 768 Z"
        fill="#e2521c"
        opacity="0.9"
      />
      <path
        className="nf-anim nf-flame nf-flame-b"
        d="M796 768 C790 748 800 734 804 716 C812 728 812 708 818 692 C826 712 836 726 830 746 C838 742 840 734 840 728 C846 744 842 758 832 768 Z"
        fill="#f59a2c"
      />
      <path
        className="nf-anim nf-flame nf-flame-c"
        d="M804 768 C800 756 806 746 810 734 C814 742 816 730 820 722 C826 736 830 750 824 768 Z"
        fill="#ffe1a0"
      />
      {/* embers */}
      {EMBERS.map((e) => (
        <circle
          key={e.id}
          cx={e.x}
          cy="716"
          r={e.r}
          fill="#ffb35c"
          className="nf-anim nf-ember"
          style={{
            "--dx": `${e.dx}px`,
            "--rise": `${-e.rise}px`,
            animationDelay: `${e.delay}s`,
            animationDuration: `${e.dur}s`,
          }}
        />
      ))}
    </g>
  );
}

function Figure() {
  // Hooded wanderer, seated, hunched toward the fire (to the right).
  return (
    <g>
      <path
        fill="#07040c"
        d="M630 770 C618 742 614 712 622 690 C630 668 642 654 648 642
           C652 628 658 616 668 606 C680 616 692 634 698 652
           C702 662 704 672 712 684 C724 696 740 704 750 718
           C756 728 756 740 752 752 L757 788 L738 790 L736 768 L700 770 Z"
      />
      {/* face opening, in shadow */}
      <path d="M684 640 C690 650 694 660 694 670 C688 664 682 654 680 644 Z" fill="#000" />
      {/* firelit rim along the hood, arm and knee */}
      <path
        d="M668 606 C680 616 690 634 698 652 C702 662 704 672 712 684 C724 696 740 704 750 718 C756 728 756 740 752 752"
        stroke="#f08a3a"
        strokeWidth="2.2"
        fill="none"
        opacity="0.6"
        className="nf-anim nf-glow"
      />
      {/* sword resting against the log */}
      <path d="M618 790 L652 692" stroke="#2a2433" strokeWidth="3" />
      <path d="M646 704 L662 709" stroke="#2a2433" strokeWidth="3" />
    </g>
  );
}

function BonfireScene({ flare, onRest, restLabel }) {
  const stars = useMemo(() => makeStars(170, 404), []);

  return (
    <svg
      viewBox="0 0 1600 900"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-0 w-full h-full"
      role="img"
      aria-label="Night scene: a hooded traveller rests under a dead tree beside a campfire, a castle on the distant horizon."
    >
      <defs>
        <linearGradient id="nf-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#020106" />
          <stop offset="50%" stopColor="#070411" />
          <stop offset="76%" stopColor="#110a22" />
          <stop offset="100%" stopColor="#1a0f30" />
        </linearGradient>
        <radialGradient id="nf-nebula" cx="0.62" cy="0.3" r="0.55">
          <stop offset="0%" stopColor="#6d3fc4" stopOpacity="0.12" />
          <stop offset="60%" stopColor="#3b2a8a" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="nf-mist" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3a2a66" stopOpacity="0" />
          <stop offset="50%" stopColor="#3a2a66" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#3a2a66" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="nf-groundGlow">
          <stop offset="0%" stopColor="#ff8a3c" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#ff6a2c" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#ff6a2c" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="nf-fireHalo">
          <stop offset="0%" stopColor="#ff9a4a" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#ff9a4a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* sky */}
      <rect width="1600" height="900" fill="url(#nf-sky)" />
      <rect width="1600" height="900" fill="url(#nf-nebula)" />
      {stars.map((s) => (
        <circle
          key={s.id}
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill="#e9e2ff"
          opacity={s.o}
          className={s.twinkle ? "nf-anim nf-twinkle" : undefined}
          style={
            s.twinkle
              ? { animationDelay: `${s.delay}s`, animationDuration: `${s.dur}s` }
              : undefined
          }
        />
      ))}

      {/* far ridges */}
      <path
        d="M0 610 C120 560 220 580 320 556 C430 530 520 575 640 560 C760 545 850 585 960 570 C1080 552 1180 590 1320 566 C1440 546 1530 575 1600 560 L1600 900 L0 900 Z"
        fill="#150c29"
      />
      <Castle />
      <rect x="0" y="560" width="1600" height="110" fill="url(#nf-mist)" className="nf-anim nf-mist" />
      <path
        d="M0 660 C160 630 300 650 460 640 C640 628 760 660 940 650 C1120 640 1260 668 1420 652 C1500 644 1560 650 1600 648 L1600 900 L0 900 Z"
        fill="#0e0820"
      />

      {/* foreground */}
      <path
        d="M0 760 C200 735 380 750 560 748 C760 745 900 752 1080 746 C1260 740 1420 756 1600 750 L1600 900 L0 900 Z"
        fill="#08050f"
      />
      <circle cx="812" cy="720" r="210" fill="url(#nf-fireHalo)" className="nf-anim nf-glow" />

      {/* scaled up and pushed left: the trunk anchors the left edge and the
          limbs run out of frame overhead */}
      <g transform="translate(-520 -237) scale(1.3)">
        <Tree />
      </g>

      <Log x={600} y={768} w={130} />
      <Figure />
      <Fire flare={flare} />

      {/* the empty seat — this is the way home */}
      <a
        href="/"
        onClick={onRest}
        className="nf-seat"
        aria-label={restLabel}
      >
        <rect x="880" y="740" width="150" height="70" fill="transparent" />
        <Log x={895} y={770} w={115} />
        <rect
          x="889"
          y="764"
          width="127"
          height="36"
          rx="18"
          fill="none"
          stroke="#f5c27a"
          strokeWidth="1.5"
          className="nf-seat-ring"
        />
        {/* white light fading in and out: the hint that this seat is the way home */}
        <circle cx="952" cy="780" r="9" fill="#fff" className="nf-anim nf-pulse-core" />
      </a>

      {/* foreground grass, darkest layer */}
      <path
        d="M0 900 L0 820 C40 812 60 800 70 790 L78 812 C100 800 112 790 120 778 L128 806 C170 815 220 818 260 830
           L1340 836 C1380 820 1420 812 1450 796 L1458 818 C1490 806 1505 796 1515 782 L1522 808 C1550 812 1580 820 1600 826 L1600 900 Z"
        fill="#040208"
      />
    </svg>
  );
}

function NotFound() {
  const navigate = useNavigate();
  const [resting, setResting] = useState(false);
  const timer = useRef(null);

  usePageSEO(
    "Page Not Found",
    "This page doesn't exist. Rest at the bonfire to return to Ayush Patel's portfolio."
  );

  // Keep error URLs out of the index (Google's recommended fix for SPA soft 404s).
  useEffect(() => {
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex";
    document.head.appendChild(meta);
    return () => {
      meta.remove();
      clearTimeout(timer.current);
    };
  }, []);

  const goHome = () => {
    if (window.triggerPageTransition) window.triggerPageTransition("/");
    else navigate("/");
  };

  const rest = (e) => {
    e.preventDefault();
    if (resting) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      goHome();
      return;
    }
    setResting(true);
    timer.current = setTimeout(goHome, REST_DELAY_MS);
  };

  const restLabel = "Rest at the bonfire — return home";

  // Portalled to <body>: under /projects/:slug this renders inside WebLayout,
  // whose stacking context would otherwise paint the footer/menu over it.
  return createPortal(
    <section className="fixed inset-0 z-50 overflow-hidden bg-black text-white">
      <BonfireScene flare={resting} onRest={rest} restLabel={restLabel} />

      {/* title */}
      <div className="absolute inset-x-0 top-[9vh] flex flex-col items-center px-6 text-center pointer-events-none">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          transition={{ duration: 1.6, delay: 0.3 }}
          className="font-ui text-[0.7rem] sm:text-xs tracking-[0.5em] uppercase text-purple-200/70 mb-5"
        >
          Error 404
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, letterSpacing: "0.05em", filter: "blur(6px)" }}
          animate={{ opacity: 1, letterSpacing: "0.22em", filter: "blur(0px)" }}
          transition={{ duration: 2.4, ease: EASE_OUT, delay: 0.5 }}
          className="font-display font-normal uppercase text-3xl sm:text-5xl md:text-6xl text-[#e6dcff] nf-title"
        >
          Page Not Found
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.4, ease: EASE_OUT, delay: 1.6 }}
          className="font-body italic text-sm sm:text-lg text-purple-100/60 mt-5 max-w-xl"
        >
          This path leads nowhere, traveller. Sit by the fire a while.
        </motion.p>
      </div>

      {/* rest: fade to black */}
      <div
        aria-hidden="true"
        className={`absolute inset-0 bg-black pointer-events-none transition-opacity duration-[1100ms] ${
          resting ? "opacity-100" : "opacity-0"
        }`}
      />
    </section>,
    document.body
  );
}

export default NotFound;
