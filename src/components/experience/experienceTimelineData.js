// Data for the branch graph in ExperienceTimeline.jsx. Everything is merged
// into one chronological stream by `date` / `start` / `end` ("YYYY-MM").

// Internships branch off to the RIGHT of the main line. Omit `end` while it's
// still going — the branch then runs on to "Today" instead of rejoining.
export const EXPERIENCE = [
  {
    org: "IIT Bombay",
    figure: "lake", // drawn by the particle layer beside this entry
    role: "Research Intern · Centre of Studies in Resources Engineering",
    start: "2026-01",
    desc: "Building an offline early-warning system for glacial lake outburst floods: an encrypted LoRa sensor buoy, a real-time alert pipeline with four severity levels, and lake-specific XGBoost risk models reaching 0.83 macro-F1.",
  },
  {
    org: "Falcon Skyworks",
    figure: "tracking", // drawn by the particle layer beside this entry
    role: "Computer Vision & AI Engineer Intern",
    start: "2026-07",
    end: "2026-10",
    desc: "Raised aerial human-detection recall on VisDrone from 66.2% to 84.1% after benchmarking 15+ approaches, built a SORT-based tracker running up to 5× faster, and a COLMAP 3D-reconstruction pipeline for drone imagery.",
  },
];

// Achievements sit on the LEFT, as points on the main line. No ranking —
// each one carries its own result and context. `date` orders them and is
// shown as "Mon YYYY". Same-month entries keep their order in this list.
export const ACHIEVEMENTS = [
  {
    event: "ISRO IROC-U ’25",
    figure: "drone", // drawn by the particle layer beside this entry
    result: "Finalist · Top 10 nationally",
    date: "2025-08",
    desc: "ISRO’s national robotics challenge for students. Built an autonomous safe-landing detection system for the drone, using altitude-adaptive image processing, obstacle detection and NED coordinate projection.",
  },
  {
    event: "Aavishkar ’25",
    figure: "brainwave", // drawn by the particle layer beside this entry
    result: "Regional Finalist",
    date: "2025-12",
    desc: "Research convention. Presented the first version of the hunger project: reading EEG and EMG signals to predict hunger before it’s consciously felt.",
  },
  {
    event: "DevHacks ’26",
    figure: "network", // drawn by the particle layer beside this entry
    result: "2nd Runner-Up",
    date: "2026-02",
    desc: "200+ teams. Built ARFL, an asynchronous federated learning framework with Byzantine fault tolerance, differential privacy, and a live training dashboard.",
  },
  {
    event: "DJS Sanshodhan",
    figure: "brain", // drawn by the particle layer beside this entry
    result: "3rd Place",
    date: "2026-03",
    desc: "Research symposium. Presented the reworked hunger-detection model, the version that later became the published paper.",
  },
  {
    event: "IndiaNext Hackathon",
    figure: "shield", // drawn by the particle layer beside this entry
    result: "Winner · BuildStorm Track",
    date: "2026-03",
    desc: "At KES Shroff College. Built Cryptix, a cyber-defence platform that flags phishing, deepfakes, voice scams and prompt injection, with explainable AI and a Chrome extension.",
  },
  {
    event: "Codefolio ’26",
    figure: "browser", // drawn by the particle layer beside this entry
    result: "1st Runner-Up",
    date: "2026-03",
    desc: "At SPIT — second place in a competition about building portfolios, which is its own kind of fitting.",
  },
  {
    event: "Multi-Modal AI Architecture for Detecting Hunger Blindness in Neurodivergent Individuals",
    figure: "paper", // drawn by the particle layer beside this entry
    result: "Published · First author",
    venue: "Journal of Intelligent Decision Making and Information Science",
    link: "https://jidmis.org/index.php/jidmis/article/view/5750",
    date: "2026-11",
    desc: "Detects hunger vs. fullness in neurodivergent people from two forehead EEG electrodes, with no labelled training data from them. The project behind Aavishkar and Sanshodhan.",
  },
];
