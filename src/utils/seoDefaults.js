// Framework-free SEO constants — imported by both the React client code
// (usePageSEO, StructuredData) and the Node-only prerender script, so the
// two never drift out of sync.

export const SITE_URL = "https://www.ayush.info";
export const DEFAULT_TITLE = "Ayush Patel | AI Engineer & Researcher";
export const DEFAULT_DESCRIPTION =
  "Ayush Patel - Computer Science student at IIT Madras & DJ Sanghvi. Building AI for the real world: continual learning, federated learning, and machine learning research.";
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;
export const HOME_H1 = "Ayush Patel | AI Engineer & Researcher";

const PERSON_ID = `${SITE_URL}/#person`;

// One Person node with a stable @id, so every other schema on the site
// (WebSite, ProfilePage, project pages) points at the same entity.
export const PERSON_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Person",
  "@id": PERSON_ID,
  name: "Ayush Patel",
  alternateName: "ayushptl1810",
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/ayush-patel.webp`,
  jobTitle: "AI Engineer & Researcher",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Mumbai",
    addressCountry: "IN",
  },
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "IIT Madras" },
    {
      "@type": "CollegeOrUniversity",
      name: "Dwarkadas J. Sanghvi College of Engineering",
    },
  ],
  description:
    "AI engineer and researcher working on continual learning, federated learning, and machine learning research.",
  knowsAbout: [
    "Machine Learning",
    "Continual Learning",
    "Federated Learning",
    "Computer Vision",
    "EEG Signal Processing",
  ],
  sameAs: [
    "https://github.com/ayushptl1810",
    "https://www.linkedin.com/in/ayushptl1810/",
    "https://www.instagram.com/ayus_hpatel05/",
  ],
};

// Homepage only — tells Google which site name to show in results.
export const WEBSITE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "Ayush Patel",
  alternateName: "ayush.info",
  url: `${SITE_URL}/`,
  author: { "@id": PERSON_ID },
};

// /about — Google lists "About Me" pages as a valid ProfilePage use case.
const personNode = { ...PERSON_SCHEMA };
delete personNode["@context"];
export const PROFILE_PAGE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: `${SITE_URL}/about`,
  mainEntity: personNode,
};

// Static-route titles/descriptions, matching each page's own usePageSEO()
// call exactly — kept here so the prerender script can reuse them verbatim.
export const STATIC_PAGE_META = {
  about: {
    title: "About Me",
    description:
      "Learn more about Ayush Patel, a CS student at IIT Madras working on AI engineering and machine learning research.",
  },
  projects: {
    title: "Projects",
    description:
      "Explore the portfolio of Ayush Patel, featuring high-performance web applications, 3D interactive sites, and AI-driven systems.",
  },
};

export function buildProjectSchema(project, pathname) {
  const normalizedPath = pathname.replace(/\/$/, "") || "/";
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    name: project.name,
    description: project.description,
    url: `${SITE_URL}${normalizedPath}`,
    codeRepository: project.github_url,
    programmingLanguage: project.tags,
    author: { "@id": PERSON_ID, "@type": "Person", name: "Ayush Patel" },
  };
}
