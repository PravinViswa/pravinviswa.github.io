import { BrowserRouter, Route, Routes } from "react-router-dom";
import RootLayout from "./app/layout";
import HomePage from "./app/page";
import CockpitPage from "./app/cockpit/page";
import OrbitPage from "./app/orbit/page";
import MapPage from "./app/map/page";
import AboutPage from "./app/planets/about/page";
import SkillsPage from "./app/planets/skills/page";
import CareerPage from "./app/planets/career/page";
import EducationPage from "./app/planets/education/page";
import AchievementsPage from "./app/planets/achievements/page";
import CertificationsPage from "./app/planets/certifications/page";
import LabPage from "./app/planets/lab/page";
import LogbookPage from "./app/planets/logbook/page";
import ContactPage from "./app/planets/contact/page";
import CaseStudyPage from "./app/lab/[slug]/page";
import NotFound from "./app/not-found";

const App = () => (
  <RootLayout>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/cockpit" element={<CockpitPage />} />
        <Route path="/orbit" element={<OrbitPage />} />
        <Route path="/map" element={<MapPage />} />
          <Route path="/planets/about" element={<AboutPage />} />
          <Route path="/planets/skills" element={<SkillsPage />} />
          <Route path="/planets/career" element={<CareerPage />} />
          <Route path="/planets/education" element={<EducationPage />} />
          <Route path="/planets/achievements" element={<AchievementsPage />} />
          <Route path="/planets/certifications" element={<CertificationsPage />} />
          <Route path="/planets/lab" element={<LabPage />} />
          <Route path="/planets/logbook" element={<LogbookPage />} />
          <Route path="/planets/contact" element={<ContactPage />} />
        <Route path="/lab/:slug" element={<CaseStudyPage />} />
        {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  </RootLayout>
);

export default App;
