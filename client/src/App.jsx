import React, { Suspense, lazy } from "react";
import { Navigate, Routes, Route } from "react-router-dom";
import { SiteProvider } from "./context/SiteContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import Layout from "./components/Layout.jsx";
import HomePage from "./pages/HomePage.jsx";

/* Keep HomePage eager for instant first paint; code-split all secondary routes */
const TeamPage = lazy(() => import("./pages/TeamPage.jsx"));
const TracksPage = lazy(() => import("./pages/TracksPage.jsx"));
const SponsorsPage = lazy(() => import("./pages/SponsorsPage.jsx"));
const SchedulePage = lazy(() => import("./pages/SchedulePage.jsx"));
const RulesPage = lazy(() => import("./pages/RulesPage.jsx"));
const ConductPage = lazy(() => import("./pages/ConductPage.jsx"));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage.jsx"));
const ContactPage = lazy(() => import("./pages/ContactPage.jsx"));
const AdminPage = lazy(() => import("./pages/AdminPage.jsx"));
const AuthPage = lazy(() => import("./pages/AuthPage.jsx"));
const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const IdCardPage = lazy(() => import("./pages/IdCardPage.jsx"));
const VerifyPage = lazy(() => import("./pages/VerifyPage.jsx"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage.jsx"));

function RouteFallback() {
  return (
    <section className="section" style={{ textAlign: "center", minHeight: "48vh", display: "grid", placeItems: "center" }}>
      <p className="font-display" style={{ margin: 0, color: "var(--goldl)", fontSize: "1.2rem", letterSpacing: "0.06em" }}>
        Loading…
      </p>
    </section>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <AuthProvider>
        <Layout>
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/login" element={<AuthPage defaultMode="login" />} />
              <Route path="/signup" element={<AuthPage defaultMode="signup" />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/id-card" element={<IdCardPage />} />
              <Route path="/pass-preview" element={<Navigate to="/id-card" replace />} />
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
          </Suspense>
        </Layout>
      </AuthProvider>
    </SiteProvider>
  );
}
