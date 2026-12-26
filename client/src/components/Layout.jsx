import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import DotCanvas from "./DotCanvas.jsx";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import WaitlistModal from "./WaitlistModal.jsx";
import { useSite } from "../context/SiteContext.jsx";

export default function Layout({ children }) {
  const { toast } = useSite();
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const el = document.querySelector(hash);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  const isStudioRoute = pathname === "/id-card" || pathname === "/pass-preview";

  return (
    <div className={`app-shell ${isStudioRoute ? "studio-mode" : ""}`}>
      <a className="skip-link" href="#main">Skip to content</a>
      {!isStudioRoute && <DotCanvas />}
      {!isStudioRoute && <Navbar />}
      <main id="main">{children}</main>
      {!isStudioRoute && <Footer />}
      <WaitlistModal />
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
