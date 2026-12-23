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

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main">Skip to content</a>
      <DotCanvas />
      <Navbar />
      <main id="main">{children}</main>
      <Footer />
      <WaitlistModal />
      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
