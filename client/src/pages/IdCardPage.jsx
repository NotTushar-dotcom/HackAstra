import React from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useSite } from "../context/SiteContext.jsx";
import { buildCardDataFromUser } from "../lib/idCardConfig.js";
import IdCardStudio from "../components/IdCardStudio.jsx";

export default function IdCardPage() {
  const { user, team, isAuthenticated } = useAuth();
  const { config } = useSite();

  const initialData = isAuthenticated && user
    ? buildCardDataFromUser({ user, team, event: config.event })
    : undefined;

  return (
    <IdCardStudio
      mode={isAuthenticated ? "dashboard" : "preview"}
      initialData={initialData}
      lockIdentity={Boolean(isAuthenticated && user?.registered)}
      backTo="/"
      backLabel="Home"
    />
  );
}
