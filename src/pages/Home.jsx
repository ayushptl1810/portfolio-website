import { usePageSEO } from "../hooks/usePageSEO";
import { useScrollToContact } from "../hooks/useScrollToContact";
import HeroComponent from "../components/home/HeroComponent";
import GroupedTechSection from "../components/home/GroupedTechSection";
import ProjectComponent from "../components/projects/ProjectComponent";
import ExperienceTimeline from "../components/experience/ExperienceTimeline";
import ContactSection from "../components/contact/ContactSection";
import IncomingTransition from "../transitions/IncomingTransition";

import { AllTechGroups } from "../utils/TechnologyGroups";
import { ProjectList } from "../utils/ProjectList";

function Home() {
  const featuredIds = ["constitution", "ambrosia", "aegis", "arfl"];

  usePageSEO();
  useScrollToContact();

  return (
    <>
      <IncomingTransition />
      <HeroComponent />
      <GroupedTechSection
        groups={AllTechGroups}
        title="Technologies I Work With"
        description="A comprehensive overview of the tools, languages, and frameworks I use to bring ideas to life."
      />
      <ProjectComponent ids={featuredIds} projectList={ProjectList} />
      <ExperienceTimeline />
      <ContactSection />
    </>
  );
}

export default Home;
