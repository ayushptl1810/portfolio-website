// Longer write-up per project, keyed by URL slug. Shown on the project page and
// baked into the prerendered HTML, so crawlers that skip JavaScript read it too.
// Facts come from each repo's README: update here when a project changes.
export const PROJECT_OVERVIEWS = {
  "samvidha-constitutional-intelligence-agent": [
    "Samvidha is a GraphRAG platform for research on the Indian Constitution. It answers questions about how articles and clauses changed across amendments, which a plain vector search handles poorly because the answer lives in the links between provisions.",
    "A LangGraph workflow classifies the question, searches a Neo4j amendment graph and a Qdrant vector index in parallel, reranks the results with a BGE cross-encoder, orders them by date and writes a cited opinion. A second agent checks that answer against the retrieved text and sends it back for another pass when something is missing.",
  ],
  "ambrosia-global-flood-intelligence-platform": [
    "AMBROSIA is a flood intelligence platform that works for any place on Earth using public satellite, weather and map data. It answers four questions: where the water is now, whether a flood is coming, which districts are most exposed and who gets cut off.",
    "Flood detection compares Sentinel-1 radar from two date windows. The forecast uses gradient-boosted trees on rain, soil moisture and river flow, and reached a ROC-AUC of 0.733 on 1,400 real flood events it had not seen, against 0.706 for three-day rainfall alone. It is decision support, not an official warning service.",
  ],
  "project-aegis": [
    "Project Aegis is an AI-assisted misinformation detection system built for Mumbai Hacks. It checks text claims, images, videos and audio against the open web and fact-checking sources, and watches social platforms for rumours that are spreading.",
    "Text goes through a three-step check, images are tested for manipulation and reverse searched, and video is split into key frames. Each debunk explains the manipulation technique behind the claim, with short learning modules so people get better at spotting it. It runs as a web app, a chatbot and a browser extension.",
  ],
  "arfl-asynchronous-robust-federated-learning": [
    "ARFL is a working lab for asynchronous, robust federated learning: many devices train one model without sharing their data, and the server has to cope with devices that are slow, hostile or both.",
    "It uses Staleness-Aware Byzantine Detection, which treats how late an update arrives as evidence. On handwritten digits with four attacking and four slow devices out of sixteen, a flipped-direction attack dropped an unprotected model to 10.3% accuracy while ARFL held 89.4%. The stealthy 'a little is enough' attack is not caught, and the project says so.",
  ],
  "influencenet": [
    "InfluenceNet is a marketplace connecting sponsors with influencers. Sponsors run campaigns and send ad requests, influencers browse campaigns and negotiate terms, and an admin moderates the platform.",
    "It was my first project, built end to end with Flask, server-rendered templates and PostgreSQL, with role-based access control and a token-protected REST API for campaigns.",
  ],
  "stackit-community-qa-forum": [
    "StackIt is a question and answer forum with rich-text posts, tags, voting, accepted answers, live notifications and an admin dashboard.",
    "The frontend is Next.js and the backend is Express with Socket.IO, so new questions, answers and votes appear without a reload. It is a hackathon project running as a public demo.",
  ],
  "zoom-trip-3d-globe-explorer": [
    "Zoom Trip is a travel discovery app built around an interactive 3D globe. Choose a location and the kind of activity you want, and it suggests places and flies the camera to them.",
    "The globe uses CesiumJS with React, and suggestions come from Google Gemini through a serverless proxy that keeps the API key off the client. Results are model generated and not independently verified.",
  ],
  "gyancortex-graphrag-research-engine": [
    "GyanCortex compares three retrieval-augmented generation pipelines on 29,950 AI and machine learning papers from OpenAlex, published between 2018 and 2024: a language model alone, hybrid RAG and GraphRAG.",
    "Hybrid RAG combines dense and BM25 search in Qdrant with rank fusion and cross-encoder reranking. GraphRAG adds a Neo4j citation graph that pulls in neighbouring papers. The pipelines are scored on 16 hand-written factual and multi-hop questions.",
  ],
  "haqq-welfare-scheme-finder": [
    "Haqq helps Indian citizens find the government welfare schemes they are entitled to. The problem it targets is discovery: many people do not know a scheme exists or whether they qualify.",
    "A web app matches a profile against 170 schemes from myScheme using search and an eligibility engine. A telephone hotline does the same with no app or internet, by keypad or speech in five languages. It is a student hackathon demo, not a government website.",
  ],
  "pravas-ai-study-abroad-counsellor": [
    "Pravas helps Indian students plan a degree in the UK, Ireland or Dubai. Its AI counsellor answers questions about courses, fees, visas and scholarships in English, Hindi or Marathi, and shows the sources behind each answer.",
    "A coverage check runs before the language model, so an English question the knowledge base cannot answer goes to a human counsellor instead of being guessed. Counsellors get a console where every lead has a written brief and a score explained line by line.",
  ],
  "safarnama-ai-trip-planner": [
    "Safarnama is a free AI trip planner that produces day-by-day plans with real places, photos, weather, routes and costs, and lets you change them by asking.",
    "The language model writes the plan but does not supply the facts. Code looks up every place on the map, marks the ones it cannot find, totals the budget and raises warnings. Plans can be shared, added to a calendar or turned into a group trip.",
  ],
  "astraea-oil-spill-attribution": [
    "Astraea is a Smart India Hackathon 2026 project that takes a Sentinel-1 radar scene, finds an oil slick, estimates which ship most likely caused it, forecasts where the oil goes next and packages the result as evidence.",
    "For each candidate vessel, OpenDrift simulates a discharge along its track, and a Bayesian ranking compares the simulated slicks with the observed one. A 'no listed vessel' outcome is scored too. On the October 2021 Huntington Beach pipeline spill, run with real AIS data, that was the answer and it was correct.",
  ],
  "circulens-recycled-material-traceability": [
    "CircuLens tracks recyclable material from street collection through processing to sale, so its chain of custody can be shown at every step.",
    "Material passports are scanned and verified by QR code, dashboards cover batches, carbon impact and EPR reporting, and a marketplace connects processed material with manufacturers.",
  ],
  "signalpost-company-research-agent": [
    "SignalPost is a research agent for Norwegian companies. Given an organisation number, it returns a profile where every fact carries its source and retrieval time, and anything it cannot verify is reported as not available.",
    "It combines Brønnøysund registry data with website, social, hiring and news signals that must pass identity checks. No language model is involved. In a hand audit of 100 published news items from a 999-company run, none was attached to the wrong company.",
  ],
  "cryptix-ai-powered-cyber-defense-platform": [
    "Cryptix checks links, emails, calls, chats, media and AI prompts for scams from one web dashboard and a Chrome extension, and explains why something was flagged.",
    "Email checks combine a DistilBERT classifier, urgency phrases, link analysis and sender anomalies. A voice intercept scores what a caller says as the call happens, looking for OTP requests and payment pressure. It is a student hackathon demo, not a security product.",
  ],
  "virtual-teaching-assistant": [
    "A teaching assistant for the Tools in Data Science course at IIT Madras. It answers student questions, including ones about screenshots, with links to the course page or forum post it used.",
    "Scrapers collect the course site and Discourse forum into about 3,700 documents indexed in Pinecone. Ranking blends vector similarity (60%), IDF keyword weight (25%) and term overlap (15%), and Gemini writes the answer, preferring official material over student posts when they disagree.",
  ],
  "quiz-master-app": [
    "Quiz Master is a full-stack quiz platform built for the IIT Madras Modern Application Development II course. Admins manage subjects, chapters, quizzes and questions, and students take timed quizzes and track their progress.",
    "The frontend is Vue 3 and the backend Flask, with Celery and Redis generating CSV reports, monthly emails and quiz reminders in the background. Correct answers are only sent after a quiz is submitted.",
  ],
  "multi-label-emotion-classification": [
    "A multi-label text classifier that detects anger, fear, joy, sadness and surprise, where one sentence can carry several emotions at once. It was trained on a dataset of 6,800 rows.",
    "I compared BiLSTM and BiGRU networks with fine-tuned BERT, RoBERTa and DeBERTa, using weighted loss and per-label thresholds for class imbalance. RoBERTa Base did best with a macro F1 of 0.852, far ahead of the recurrent models.",
  ],
  "phoenix-ground-control-station": [
    "Phoenix is a ground control station for managing a fleet of autonomous drones, with waypoint mission planning and object detection.",
    "A FastAPI backend handles telemetry and commands for several drones over MAVLink. Detection can run on YOLO for real-time speed or Google Gemini for contextual analysis.",
  ],
};
