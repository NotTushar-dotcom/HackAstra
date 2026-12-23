import React from "react";
import { Routes, Route } from "react-router-dom";
import { SiteProvider } from "./context/SiteContext.jsx";
import Layout from "./components/Layout.jsx";
import HomePage from "./pages/HomePage.jsx";
import TeamPage from "./pages/TeamPage.jsx";
import TracksPage from "./pages/TracksPage.jsx";
import SponsorsPage from "./pages/SponsorsPage.jsx";
import SchedulePage from "./pages/SchedulePage.jsx";
import RulesPage from "./pages/RulesPage.jsx";
import ConductPage from "./pages/ConductPage.jsx";
import PrivacyPage from "./pages/PrivacyPage.jsx";
import ContactPage from "./pages/ContactPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  return (
    <SiteProvider>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/team" element={<TeamPage />} />
          <Route path="/tracks" element={<TracksPage />} />
          <Route path="/sponsors" element={<SponsorsPage />} />
          <Route path="/schedule" element={<SchedulePage />} />
          <Route path="/rules" element={<RulesPage />} />
          <Route path="/code-of-conduct" element={<ConductPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </SiteProvider>
  );
}
