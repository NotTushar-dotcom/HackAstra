import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { useSite } from "../context/SiteContext.jsx";
import { buildCardDataFromUser } from "../lib/idCardConfig.js";
import IdCardStudio from "./IdCardStudio.jsx";

export default function DigitalPass({
  user,
  team,
  onRegisterClick,
  onCreateTeamClick,
  onJoinTeamClick,
}) {
  const { config, showToast } = useSite();
  const isRegistered = Boolean(user?.registered && user?.participantId);
  const verifyPath = user?.verificationCode ? `/verify/${user.verificationCode}` : "";

  const cardData = useMemo(
    () => buildCardDataFromUser({ user, team, event: config.event }),
    [user, team, config.event]
  );

  const copyParticipantId = async () => {
    if (!user?.participantId) return;
    try {
      await navigator.clipboard.writeText(user.participantId);
      showToast(`Participant ID copied: ${user.participantId}`);
    } catch {
      showToast(`Copy manually: ${user.participantId}`);
    }
  };

  return (
    <div style={{ display: "grid", gap: 22 }}>
      <IdCardStudio
        mode="dashboard"
        initialData={cardData}
        lockIdentity={true}
        embedded={true}
        defaultDrawerOpen={false}
      />

      {/* Focused Actions Beneath 3D Pass */}
      <div className="pass-actions">
        {!isRegistered ? (
          <button type="button" className="btn btn-primary btn-sm" onClick={onRegisterClick}>
            Complete Registration to Activate QR Pass ↗
          </button>
        ) : (
          <>
            <button type="button" className="btn btn-primary btn-sm" onClick={copyParticipantId}>
              Copy ID: {user.participantId}
            </button>
            <Link to={verifyPath} className="btn btn-blue btn-sm">
              Verify QR Pass ↗
            </Link>
            {!team && (
              <>
                <button type="button" className="btn btn-cream btn-sm" onClick={onCreateTeamClick}>
                  + Create Team
                </button>
                <button type="button" className="btn btn-outline btn-sm" onClick={onJoinTeamClick}>
                  Join Team
                </button>
              </>
            )}
            <Link to="/id-card" className="btn btn-outline btn-sm">
              Open Fullscreen Studio ↗
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
