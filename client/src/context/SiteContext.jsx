import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api } from "../lib/api.js";
import {
  FALLBACK_CONFIG,
  FALLBACK_TRACKS,
  FALLBACK_SCHEDULE,
  FALLBACK_SPONSORS,
  FALLBACK_PEOPLE,
  FALLBACK_FAQS,
} from "../data/fallbackData.js";

const SiteContext = createContext(null);

export function SiteProvider({ children }) {
  const [data, setData] = useState({
    loading: true,
    source: "static-preview",
    config: FALLBACK_CONFIG,
    tracks: FALLBACK_TRACKS,
    schedule: FALLBACK_SCHEDULE,
    sponsors: FALLBACK_SPONSORS,
    people: FALLBACK_PEOPLE,
    faqs: FALLBACK_FAQS,
  });
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [toast, setToast] = useState("");

  const showToast = useCallback((message) => setToast(message), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 3800);
    return () => clearTimeout(t);
  }, [toast]);

  const refresh = useCallback(async () => {
    try {
      const res = await api.bootstrap();
      const valid = res && res.config?.event && Array.isArray(res.tracks);
      if (!valid) {
        setData((prev) => ({ ...prev, loading: false, source: "static-preview" }));
        return;
      }
      setData({
        loading: false,
        source: res.source || "mongodb",
        config: res.config,
        tracks: res.tracks.length ? res.tracks : FALLBACK_TRACKS,
        schedule: Array.isArray(res.schedule) && res.schedule.length ? res.schedule : FALLBACK_SCHEDULE,
        sponsors: Array.isArray(res.sponsors) ? res.sponsors : FALLBACK_SPONSORS,
        people: Array.isArray(res.people) && res.people.length ? res.people : FALLBACK_PEOPLE,
        faqs: Array.isArray(res.faqs) && res.faqs.length ? res.faqs : FALLBACK_FAQS,
      });
    } catch {
      setData((prev) => ({ ...prev, loading: false, source: "static-preview" }));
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
