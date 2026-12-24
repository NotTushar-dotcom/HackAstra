import React from "react";
import { Routes, Route } from "react-router-dom";
import { SiteProvider } from "./context/SiteContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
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
import AuthPage from "./pages/AuthPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import VerifyPage from "./pages/VerifyPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";

export default function App() {
  return (
    <SiteProvider>
      <AuthProvider>
        <Layout>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/login" element={<AuthPage defaultMode="login" />} />
            <Route path="/signup" element={<AuthPage defaultMode="signup" />} />
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/verify" element={<VerifyPage />} />
            <Route path="/verify/:code" element={<VerifyPage />} />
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
      </AuthProvider>
    </SiteProvider>
  );
}
