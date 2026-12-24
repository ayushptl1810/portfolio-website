// Import project images
import influenceNetImage from "../assets/images/InfluenceNet.webp";
import codecircuitImage from "../assets/images/Codecircuit.webp";
import quizAppImage from "../assets/images/QuizApp.webp";
import virtualTeachingAssistantImage from "../assets/images/VirtualTeachingAssistant.webp";
import projectAegisImage from "../assets/images/ProjectAegis.webp";
import stackItImage from "../assets/images/StackIt.webp";
import PhoenixGCSImage from "../assets/images/PhoenixGCS.webp";
import CryptixImage from "../assets/images/Cryptix.webp";
import ARFLImage from "../assets/images/ARFL.webp";
import AmbrosiaImage from "../assets/images/Ambrosia.webp";
import ConstitutionImage from "../assets/images/ConstitutionAgent.webp";
import GyanCortexImage from "../assets/images/GyanCortex.webp";
import HaqqImage from "../assets/images/Haqq.webp";
import PravasImage from "../assets/images/Pravas.webp";
import SafarnamaImage from "../assets/images/Safarnama.webp";
import AstraeaImage from "../assets/images/Astraea.webp";
import CircuLensImage from "../assets/images/CircuLens.webp";
import SignalPostImage from "../assets/images/SignalPost.webp";

const ProjectList = [
  {
    id: "constitution",
    name: "Samvidha - Constitutional Intelligence Agent",
    tags: [
      "React",
      "FastAPI",
      "LangGraph",
      "Neo4j",
      "Qdrant",
      "Groq",
      "Three.js",
    ],
    github_url: "https://github.com/ayushptl1810/ConstitutionAgent",
    owner: "ayushptl1810",
    repo: "ConstitutionAgent",
    description:
      "A GraphRAG-powered constitutional research platform that transforms the Indian Constitution into a queryable intelligence network, enabling users to trace the evolution of laws across decades of amendments.",
    points: [
      "Architected a multi-agent LangGraph orchestration pipeline combining Neo4j graph traversal and Qdrant vector search, fused via a BGE-Reranker model for high-precision hybrid retrieval.",
      "Built a real-time streaming interface using Server-Sent Events (SSE) to broadcast live agent execution traces and legal reasoning steps to the frontend terminal.",
      "Developed an interactive 3D constitutional knowledge graph using react-force-graph-3d (Three.js), with color-coded nodes, a scrubbable temporal timeline, and a mobile-responsive adaptive layout.",
      "Implemented a zero-config lifecycle manager that auto-provisions Neo4j and Qdrant Docker containers locally and switches to Aura/Cloud connections in production without code changes.",
    ],
    image: ConstitutionImage,
    deployed_url: "https://constitution-agent.vercel.app",
  },
  {
    id: "ambrosia",
    name: "AMBROSIA - Global Flood Intelligence Platform",
    tags: [
      "React",
      "CesiumJS",
      "FastAPI",
      "PostgreSQL",
      "Sentinel-1"
    ],
    github_url: "https://github.com/JayGuri/Ambrosia",
    owner: "JayGuri",
    repo: "Ambrosia",
    description: "Flood intelligence for anywhere on Earth from public satellite, weather and map data: where the water is, which days ahead look like past floods, which districts are most exposed, and who gets cut off.",
    points: [
      "Flood detection that compares Sentinel-1 radar across two date windows, working through cloud and at night.",
      "Seven-day flood signal scored by how closely each day matches the start of past floods.",
      "District risk ranking from terrain, flood history, forecast rain, population and hospitals, with reasons in plain words.",
      "Lifeline access analysis that closes flooded roads and re-routes to each hospital and school, with PDF, GeoJSON and CSV exports."
    ],
    image: AmbrosiaImage,
    deployed_url: "https://ambrosia-y67n.onrender.com",
  },
  {
    id: "aegis",
    name: "Project Aegis",
    tags: [
      "FastAPI",
      "MERN",
      "Razorpay",
      "WebSockets",
      "Redis",
      "Transformers",
    ],
    github_url: "https://github.com/ayushptl1810/MumbaiHacksJbbr",
    owner: "ayushptl1810",
    repo: "MumbaiHacksJbbr",
    description:
      "An end-to-end fact-checking and media literacy platform that monitors rumours in real time, debunks them using AI, and offers curated educational modules.",
    points: [
      "Developed a real-time rumour monitoring system with AI-driven debunking and confidence scoring.",
      "Built a personalized educational platform featuring interactive modules and domain-based content filtering.",
      "Integrated a role-based subscription model (Free, Pro, Enterprise) using Razorpay for payment processing.",
      "Implemented a multi-modal verification chatbot supporting text, image, audio and video analysis for misinformation detection.",
      "Developed a Chrome extension for real-time browsing monitoring, automatically alerting users to potential misinformation and linking to verified debunks.",
    ],
    image: projectAegisImage,
    deployed_url: "https://mumbai-hacks-jbbr-u5g4.vercel.app/",
  },
  {
    id: "arfl",
    name: "ARFL - Asynchronous Robust Federated Learning",
    tags: [
      "React",
      "Vite",
      "FastAPI",
      "PyTorch",
      "WebSockets",
      "MongoDB",
      "Terraform",
    ],
    github_url: "https://github.com/JayGuri/DevHacks",
    owner: "JayGuri",
    repo: "DevHacks",
    description:
      "A production-ready asynchronous federated learning framework with Byzantine fault tolerance, differential privacy, and a real-time React monitoring dashboard for distributed ML training.",
    points: [
      "Developed the real-time React + Vite monitoring dashboard that streams live training metrics, client trust scores, and aggregation events from the server via Server-Sent Events (SSE).",
      "Built the FastAPI backend managing WebSocket-based client connections, asynchronous buffer aggregation, and JWT-secured node registration backed by MongoDB.",
      "Implemented staleness-aware Byzantine defense combining an L2-Norm Gatekeeper with advanced aggregation strategies (Krum, Trimmed Mean, Coordinate Median) and dynamic client trust scoring.",
      "Integrated client-side Differential Privacy via DP-SGD (Opacus) and a configurable network degradation simulator supporting packet loss, latency injection, and partition scenarios.",
    ],
    image: ARFLImage,
    deployed_url: "https://arfl.vercel.app",
  },
  {
    id: "influencenet",
    name: "InfluenceNet",
    tags: ["Flask", "Flask-SQLAlchemy", "Flask-Restful"],
    github_url: "https://github.com/ayushptl1810/InfluenceNet",
    owner: "ayushptl1810",
    repo: "InfluenceNet",
    description:
      "A platform to connect sponsors with influencers so that sponsors can get their products/services advertised and influencers can get monetary benefits.",
    points: [
      "Designed a role-based dashboard for streamlined campaign and ad request management.",
      "Implemented a dynamic ad request system with renegotiation capabilities.",
      "Developed search, filter, and analytics features for improved user insights.",
      "Created optimized RESTful API endpoints with secure authentication.",
    ],
    image: influenceNetImage,
    deployed_url: "https://influencer-sponsorship-system.vercel.app",
  },
  {
    id: "stackit",
    name: "StackIt - Community Q&A Forum",
    tags: ["NextJs", "TailwindCSS", "SocketIO", "JWT", "Express"],
    github_url: "https://github.com/HarshilForWork/Odoo_JBBR",
    owner: "HarshilForWork",
    repo: "Odoo_JBBR",
    description:
      "A modern, feature-rich Q&A forum for asking questions, sharing knowledge, and building a community around knowledge exchange.",
    points: [
      "Designed a role-based Q&A platform with secure JWT authentication, user profiles, and rich content editor supporting images, tags, and edit tracking.",
      "Implemented real-time updates and notifications via Socket.IO for answers, votes, and content interactions.",
      "Built an admin dashboard for user management, content moderation, analytics, and global announcements.",
      "Integrated search, filtering, and pagination workflows for efficient content discovery and seamless user experience.",
    ],
    image: stackItImage,
    deployed_url: "https://odoo-jbbr.vercel.app",
  },
  {
    id: "zoomtrip",
    name: "Zoom Trip - 3D Globe Explorer",
    tags: ["React", "Cesium", "Gemini AI"],
    github_url: "https://github.com/ayushptl1810/codecircuit",
    owner: "ayushptl1810",
    repo: "codecircuit",
    description:
      "A modern web application that helps users discover and explore places around the world using an interactive 3D globe visualization. ",
    points: [
      "Built an interactive 3D globe application to help users explore global destinations using CesiumJS, React and Gemini AI for intelligent place suggestions based on user preferences and activity types.",
      "Implemented real-time visualization with smooth camera transitions, animated globe interactions, and instant location highlighting.",
      "Developed dynamic filtering and search capabilities, allowing users to refine results with contextual filters per activity type.",
    ],
    image: codecircuitImage,
    deployed_url: "https://codecircuit-one.vercel.app",
  },
  {
    id: "gyancortex",
    name: "GyanCortex - GraphRAG Research Engine",
    tags: ["React", "FastAPI", "Qdrant", "Neo4j", "Groq"],
    github_url: "https://github.com/ayushptl1810/TigerGraph-Hack",
    owner: "ayushptl1810",
    repo: "TigerGraph-Hack",
    description:
      "A multi-pipeline RAG system that answers factual and multi-hop questions over about 30,000 AI/ML research papers, comparing three retrieval architectures against a hand-written benchmark.",
    points: [
      "Three pipelines of increasing sophistication: LLM-only baseline, hybrid RAG and GraphRAG.",
      "Hybrid retrieval over Qdrant with dense and BM25 vectors, rank fusion and cross-encoder reranking.",
      "Citation graph in Neo4j that expands search to neighbouring papers.",
      "Evaluation with an LLM judge, BERTScore and per-query cost tracking.",
    ],
    image: GyanCortexImage,
    deployed_url: "https://tiger-graph-hack.vercel.app",
  },
  {
    id: "haqq",
    name: "Haqq - Welfare Scheme Finder",
    tags: ["React", "FastAPI", "Twilio", "Groq", "Sarvam"],
    github_url: "https://github.com/ayushptl1810/HackanovaTCET-2026",
    owner: "ayushptl1810",
    repo: "HackanovaTCET-2026",
    description:
      "A civic-tech platform that connects Indian citizens to government welfare schemes they are entitled to, over the web and over a phone call.",
    points: [
      "Matches a citizen profile against myScheme data with semantic search and an eligibility engine.",
      "Telephone hotline that needs no app or internet, with keypad or speech input in five languages.",
      "Scheme ingestion pipeline with scheduled refresh and a service centre locator by pincode.",
    ],
    image: HaqqImage,
    deployed_url: "https://haqq-gold.vercel.app",
  },
  {
    id: "pravas",
    name: "Pravas - AI Study Abroad Counsellor",
    tags: ["React", "TypeScript", "FastAPI", "MongoDB", "Twilio", "Sarvam"],
    github_url: "https://github.com/JayGuri/pravas",
    owner: "JayGuri",
    repo: "pravas",
    description:
      "An AI study-abroad counsellor for the UK, Ireland and Dubai that shows its sources, says when it does not know, and hands each student to a human with the reasoning attached.",
    points: [
      "Answers questions on courses, fees, visas and scholarships in English, Hindi and Marathi with source citations.",
      "Coverage check that runs before the language model, so unsupported questions go to a counsellor.",
      "Counsellor console with a written brief and an explainable score for every lead.",
    ],
    image: PravasImage,
    deployed_url: "https://pravas-study.vercel.app",
  },
  {
    id: "safarnama",
    name: "Safarnama - AI Trip Planner",
    tags: ["Next.js", "TypeScript", "FastAPI", "MapLibre", "WebGL"],
    github_url: "https://github.com/JayGuri/SafarnamaAi",
    owner: "JayGuri",
    repo: "SafarnamaAi",
    description:
      "A free AI trip planner that checks its own work: every place is looked up on the map and the budget is added up by code.",
    points: [
      "Day-by-day plans with real places, photos, weather, routes and costs, editable by asking.",
      "Verification step that marks places it cannot find on the map.",
      "Live 3D globe, shareable links, calendar export, group trips and journals.",
    ],
    image: SafarnamaImage,
    deployed_url: "https://safarnamaai.vercel.app",
  },
  {
    id: "astraea",
    name: "Astraea - Oil Spill Attribution",
    tags: ["Next.js", "FastAPI", "MapLibre", "OpenDrift", "Sentinel-1"],
    github_url: "https://github.com/ayushptl1810/Astraea",
    owner: "ayushptl1810",
    repo: "Astraea",
    description:
      "A Smart India Hackathon 2026 system that detects oil slicks in satellite radar, estimates which ship most likely caused each one, forecasts the drift and packages the evidence.",
    points: [
      "Dark-spot detection on Sentinel-1 scenes with lookalike rejection.",
      "Bayesian ranking of candidate vessels from AIS tracks and drift simulation.",
      "24 to 48 hour drift forecast and rule-based response recommendations.",
      "Evidence packets with ranked suspects, timeline and stated uncertainty.",
    ],
    image: AstraeaImage,
    deployed_url: "https://astraea-sih-26.vercel.app",
  },
  {
    id: "circulens",
    name: "CircuLens - Recycled Material Traceability",
    tags: ["React", "FastAPI", "Leaflet", "Recharts"],
    github_url: "https://github.com/AgentR04/ForTheMatPlot_hn4",
    owner: "AgentR04",
    repo: "ForTheMatPlot_hn4",
    description:
      "A traceability system that tracks recyclable material from street collection through processing to sale, proving chain of custody.",
    points: [
      "Material passports with QR scanning and verification.",
      "Dashboards for batches, carbon impact and EPR reporting.",
      "Marketplace connecting processed material with manufacturing partners.",
    ],
    image: CircuLensImage,
    deployed_url: "https://for-the-mat-plot-hn4.vercel.app",
  },
  {
    id: "signalpost",
    name: "SignalPost - Company Research Agent",
    tags: ["Python", "FastAPI", "PostgreSQL", "SSE"],
    github_url: "https://github.com/ayushptl1810/SignalPost-Agent",
    owner: "ayushptl1810",
    repo: "SignalPost-Agent",
    description:
      "An evidence-first research agent for Norwegian companies where every fact carries its source and anything unverifiable is reported as not available.",
    points: [
      "Builds profiles from registry data plus website, social, hiring and news signals.",
      "Identity checks that reject similar-name, directory and group pages.",
      "Source URL, retrieval time and content hash for every claim, with no LLM involved.",
      "Public API over 1,101 pre-researched companies with around 970 tests.",
    ],
    image: SignalPostImage,
    deployed_url: "https://signalpost-eight.vercel.app",
  },
  {
    id: "cryptix",
    name: "Cryptix - AI-Powered Cyber Defense Platform",
    tags: [
      "React",
      "Vite",
      "TailwindCSS",
      "FastAPI",
      "SHAP",
      "Transformers",
      "Twilio",
    ],
    github_url: "https://github.com/ayushptl1810/KES-Hack",
    owner: "ayushptl1810",
    repo: "KES-Hack",
    description:
      "A multi-layered cyber defense platform combining ML-based threat detection, explainable AI, and a Chrome extension to protect against phishing, deepfakes, voice scams, and prompt injection attacks.",
    points: [
      "Developed the React dashboard frontend covering nine threat monitoring pages — Phishing, Voice, Email, Deepfake, XAI, Prompt Guard, Mitigation, and Pricing — with a shared sidebar, metric cards, and a token-level SHAP heatmap visualization.",
      "Built the PhishGuard Chrome extension (Manifest V3) with real-time URL interception, Gmail DOM parsing for automatic email threat banners, and live textarea monitoring for prompt injection pattern detection.",
      "Implemented a multi-signal score fusion engine combining rule-based heuristics (40%) and DistilBERT ML scoring (60%), with user vulnerability profiling and false positive feedback collection for continuous learning.",
      "Integrated real-time voice scam interception via Twilio webhooks with SSE-streamed live call updates to the dashboard and automated WhatsApp alerts on high-risk calls.",
    ],
    image: CryptixImage,
    deployed_url: "https://wingineers.vercel.app",
  },
  {
    id: "vta",
    name: "Virtual Teaching Assistant",
    tags: ["FastAPI", "Pinecone", "BS4", "Playwright"],
    github_url: "https://github.com/ayushptl1810/TDS_Virtual_TA",
    owner: "ayushptl1810",
    repo: "TDS_Virtual_TA",
    description:
      "A virtual teaching assistant for the Tools in Data Science (TDS) course at IIT Madras, powered by Pinecone vector search and Google's Gemini AI.",
    points: [
      "Built Robust Web and Forum Scrapers: Extracted structured content and metadata from both Markdown course files and Discourse forums, ensuring seamless integration and high-quality downstream data processing.",
      "Deployed Scalable Vector Search Infrastructure: Deployed scalable vector search infrastructure using Pinecone and LLaMA v2 embeddings after migrating from FAISS and Sentence Transformers, with optimized batch upserts, rate-limit handling, and metadata-aware indexing for efficient, large-scale semantic search.",
      "Implemented Adaptive, TF-IDF-Driven Search Logic: Developed a hybrid search algorithm that dynamically learns keyword weights, chunks and ranks context intelligently, and fuses course and forum content to return rich, relevant results, which are then passed to Gemini AI for final answer generation.",
    ],
    image: virtualTeachingAssistantImage,
    deployed_url: "https://virtual-teaching-assistant-iitm.streamlit.app/",
  },
  {
    id: "quizmaster",
    name: "Quiz Master App",
    tags: ["VueJs", "ChartJs", "Redux", "Celery", "Flask", "Flask-SQLAlchemy"],
    github_url: "https://github.com/ayushptl1810/Quiz-Master-App-V2",
    owner: "ayushptl1810",
    repo: "Quiz-Master-App-V2",
    description:
      "A comprehensive web-based quiz management system with real-time quiz taking, automated reporting, personalized summary generation and administrative controls.",
    points: [
      "Designed a role-based dashboard for students and administrators with secure JWT authentication.",
      "Implemented real-time quiz workflows with timer functionality, answer tracking, and instant scoring.",
      "Built content management tools for subjects, chapters, quizzes, and student records.",
      "Developed automated reporting and analytics with Celery background tasks and interactive Chart.js dashboards.",
    ],
    image: quizAppImage,
    deployed_url: "https://quiz-master-inky.vercel.app",
  },
  {
    id: "emotion",
    name: "Multi-Label Emotion Classification",
    tags: ["FastAPI", "TensorFlow", "Transformers", "Docker", "WandB"],
    github_url: "https://github.com/23f2001281/DL-GenAI-Project-Sept",
    owner: "23f2001281",
    repo: "DL-GenAI-Project-Sept",
    description:
      "A robust multi-label text classification system capable of detecting multiple emotions (Anger, Fear, Joy, Sadness, Surprise) simultaneously using fine-tuned RoBERTa transformers.",
    points: [
      "Architected State-of-the-Art NLP Models: Benchmarked and fine-tuned multiple Transformer architectures (RoBERTa, BERT, DeBERTa) against RNNs, achieving a superior Macro F1 score of 0.852 with the RoBERTa Base model.",
      "Optimized Training for Imbalanced Data: Implemented weighted binary cross-entropy loss and custom per-label threshold tuning to address dataset imbalance, ensuring high sensitivity even for minority emotion classes.",
      "Production-Ready API Deployment: Developed a containerized FastAPI service for real-time inference, featuring efficient tokenization strategies, input validation, and scalable deployment configurations for cloud environments.",
    ],
    image: null,
    deployed_url: "https://huggingface.co/Meshyboi/Multi-Emotion-Classification",
  },
  {
    id: "phoenix",
    name: "Phoenix Ground Control Station",
    tags: [
      "NextJs",
      "TailwindCSS",
      "FastAPI",
      "Python",
      "Google Gemini",
      "YOLO",
      "Mavlink",
    ],
    github_url: "https://github.com/DJSPhoenix/SAE-Aerothon-GCS-25",
    owner: "DJSPhoenix",
    repo: "SAE-Aerothon-GCS-25",
    description:
      "A high-performance Ground Control Station (GCS) system designed for autonomous drone fleet management, featuring advanced mission planning and a dual-engine AI architecture for versatile object detection.",
    points: [
      "Engineered a flexible AI pipeline supporting both Google Gemini for contextual analysis and YOLO for high-speed, real-time inference.",
      "Developed a high-throughput FastAPI backend to manage concurrent telemetry streams and command execution for multiple drones.",
      "Implemented complex waypoint mission planning and dynamic path optimization algorithms for autonomous navigation.",
      "Architected a scalable communication layer using Mavlink to ensure reliable fleet synchronization and control.",
    ],
    image: PhoenixGCSImage,
    deployed_url: null,
  },
];

export { ProjectList };
