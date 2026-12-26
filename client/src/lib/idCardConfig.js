export const CARD_DIMENSIONS = {
  width: 1536,
  height: 2472,
  label: "1536 × 2472 HD",
  aspect: 1536 / 2472,
};

export const EXPORT_4K_SIZE = {
  width: 3840,
  height: 2880,
};

export const CARD_TRACKS = [
  "AI / GenAI",
  "Web 3.0",
  "Coding & Development",
  "Innovation & Tools",
  "HealthTech",
  "EdTech",
  "FinTech",
  "Sustainability",
  "Open Innovation",
];

// Exact normalized pill interior rects inside id-card-front.webp (1536 × 2472)
export const FRONT_PILL_RECTS = [
  { key: "name", placeholder: "FULL NAME", x: 0.244, y: 0.553, w: 0.638, h: 0.034 },
  { key: "college", placeholder: "COLLEGE / INSTITUTE", x: 0.244, y: 0.602, w: 0.638, h: 0.034 },
  { key: "branchYear", placeholder: "BRANCH & YEAR", x: 0.244, y: 0.652, w: 0.638, h: 0.034 },
  { key: "participantId", placeholder: "ROLL / BADGE NO.", x: 0.244, y: 0.701, w: 0.638, h: 0.034 },
  { key: "teamName", placeholder: "TEAM NAME", x: 0.244, y: 0.750, w: 0.638, h: 0.034 },
  { key: "track", placeholder: "TRACK", x: 0.244, y: 0.798, w: 0.638, h: 0.034 },
];

// Exact padded rect behind the genuine transparent Mughal-arch cutout window in id-card-front.webp
export const FRONT_PHOTO_WINDOW = {
  x: 0.376,
  y: 0.246,
  w: 0.322,
  h: 0.23,
};

export const GOLD_HARDWARE = {
  color: "#f0c259",
  emissive: "#2b1904",
  roughness: 0.2,
  metalness: 0.96,
};

export const DEFAULT_CARD_DATA = {
  name: "",
  college: "",
  branchYear: "",
  participantId: "",
  teamName: "",
  track: "",
  photoDataUrl: "",
  verifyUrl: "",
};

export const DEFAULT_CARD_OPTIONS = {
  cardSize: 0.66,
  strapLength: 0.36,
  strapWidth: 0.92,
  gravity: 1.0,
  damping: 0.54,
  elasticity: 0.5,
  breeze: 0.32,
  interactive: true,
  dropIntro: true,
};

export function buildCardDataFromUser({ user, team, event }) {
  const origin = typeof window !== "undefined" ? window.location.origin : "https://hackastra.xyz";
  const branchYear = [user?.branch, user?.yearOfStudy].filter(Boolean).join(" · ");
  const isRegistered = Boolean(user?.registered && user?.participantId);
  const verifyPath = user?.verificationCode ? `/verify/${user.verificationCode}` : "";

  return {
    name: user?.name || "",
    college: user?.college || event?.venueName || "",
    branchYear,
    participantId: isRegistered ? user.participantId : "",
    teamName: team ? team.name : "Not Assigned",
    track: team?.track || user?.trackInterest || "",
    photoDataUrl: "",
    verifyUrl: verifyPath ? `${origin}${verifyPath}` : `${origin}/id-card`,
  };
}
