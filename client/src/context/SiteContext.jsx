import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "../lib/api.js";

const SiteContext = createContext(null);

const FALLBACK_CONFIG = {
  event: {
    name: "HackAstra 1.0",
    tagline: "Kurukshetra of Code",
    hindiTagline: "कुरुक्षेत्र ऑफ कोड",
    hindiMotto: "विचार से हकीकत तक",
    domain: "https://hackastra.xyz/",
    startISO: "2027-02-26T10:00:00+05:30",
    displayDate: "26–27 Feb 2027",
    duration: "24 Hours · In-Person",
    venueName: "GL Bajaj Group of Institutions",
    venueFull: "GL Bajaj Group of Institutions, Mathura, Uttar Pradesh, India",
    cityState: "Mathura, Uttar Pradesh, India",
    mapEmbedUrl:
      "https://www.google.com/maps?q=GL+Bajaj+Group+of+Institutions+Mathura+Uttar+Pradesh&output=embed",
    mapDirectionsUrl:
      "https://www.google.com/maps/search/?api=1&query=GL+Bajaj+Group+of+Institutions+Mathura+Uttar+Pradesh",
    organizersShort: "ELLUSION × IEEE SB STB15661",
    organizersFull: "ELLUSION × GL Bajaj Group of Institutions · IEEE Student Branch STB15661",
    email: "ellusion@glbajajgroup.org",
    registrationOpen: false,
    registrationUrl: "",
    prospectusUrl: "/assets/prospectus.pdf",
  },
  socials: { instagram: "https://www.instagram.com/ellusion_glbgim/" },
  marquees: {
    top: ["BEYOND TIME", "BEYOND SPACE", "KURUKSHETRA OF CODE", "विचार से हकीकत तक"],
    bottom: ["24 HOURS", "BUILD", "INNOVATE", "SHIP", "AI", "WEB 3.0", "HEALTHTECH", "EDTECH", "FINTECH", "SUSTAINABILITY", "OPEN INNOVATION"],
  },
  stats: [],
  coHosts: [],
  prizes: [],
  specialAwards: [],
  perks: [],
  milestones: [],
  sponsorTiers: [],
  peopleCategories: [],
  rubric: [],
};

export function SiteProvider({ children }) {
  const [data, setData] = useState({
    loading: true,
    source: "loading",
    config: FALLBACK_CONFIG,
    tracks: [],
    schedule: [],
    sponsors: [],
    people: [],
    faqs: [],
  });
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = useCallback((message) => {
    setToast(message);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3800);
    return () => clearTimeout(t);
  }, [toast]);

  const refresh = useCallback(async () => {
    try {
      const res = await api.bootstrap();
      setData({
        loading: false,
        source: res.source || "api",
        config: res.config || FALLBACK_CONFIG,
        tracks: res.tracks || [],
        schedule: res.schedule || [],
        sponsors: res.sponsors || [],
        people: res.people || [],
        faqs: res.faqs || [],
      });
    } catch (err) {
      setData((prev) => ({ ...prev, loading: false, source: "offline-client" }));
      console.warn("[SiteContext] Could not reach Express API:", err.message);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <SiteContext.Provider
      value={{
        ...data,
        refresh,
        waitlistOpen,
        openWaitlist: () => setWaitlistOpen(true),
        closeWaitlist: () => setWaitlistOpen(false),
        toast,
        showToast,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite must be used inside SiteProvider");
  return ctx;
}
