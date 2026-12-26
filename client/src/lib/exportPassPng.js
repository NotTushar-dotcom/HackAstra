import QRCode from "qrcode";

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function truncateText(ctx, text, maxWidth) {
  const str = String(text || "");
  if (ctx.measureText(str).width <= maxWidth) return str;
  let out = str;
  while (out.length > 0 && ctx.measureText(out + "…").width > maxWidth) {
    out = out.slice(0, -1);
  }
  return out + "…";
}

export async function renderPassToBlob({ user, team, verifyUrl, event }) {
  const W = 1920;
  const H = 820;
  const STUB_X = 1380;
  const NOTCH_R = 30;
  const R = 36;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Outer ticket silhouette path helper (used for both clip and crisp gold edge border)
  const traceTicketPath = () => {
    ctx.beginPath();
    ctx.moveTo(R, 0);
    ctx.lineTo(STUB_X - NOTCH_R, 0);
    ctx.arc(STUB_X, 0, NOTCH_R, Math.PI, 0, true);
    ctx.lineTo(W - R, 0);
    ctx.quadraticCurveTo(W, 0, W, R);
    ctx.lineTo(W, H - R);
    ctx.quadraticCurveTo(W, H, W - R, H);
    ctx.lineTo(STUB_X + NOTCH_R, H);
    ctx.arc(STUB_X, H, NOTCH_R, 0, Math.PI, true);
    ctx.lineTo(R, H);
    ctx.quadraticCurveTo(0, H, 0, H - R);
    ctx.lineTo(0, R);
    ctx.quadraticCurveTo(0, 0, R, 0);
    ctx.closePath();
  };

  ctx.save();
  traceTicketPath();
  ctx.clip();

  // LEFT SECTION — Rich burgundy gradient + subtle paper dot texture
  const bg = ctx.createLinearGradient(0, 0, STUB_X, H);
  bg.addColorStop(0, "#210609");
  bg.addColorStop(0.52, "#480a11");
  bg.addColorStop(1, "#681018");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, STUB_X, H);

  const glow = ctx.createRadialGradient(220, 110, 10, 220, 110, 560);
  glow.addColorStop(0, "rgba(229, 169, 58, 0.16)");
  glow.addColorStop(1, "rgba(229, 169, 58, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, STUB_X, H);

  ctx.fillStyle = "rgba(253, 241, 211, 0.045)";
  for (let y = 22; y < H; y += 30) {
    for (let x = 22; x < STUB_X; x += 30) {
      ctx.beginPath();
      ctx.arc(x, y, 1.7, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // RIGHT SECTION — Warm cream QR stub
  const stubBg = ctx.createLinearGradient(STUB_X, 0, W, H);
  stubBg.addColorStop(0, "#fdf5e1");
  stubBg.addColorStop(1, "#f1e1bc");
  ctx.fillStyle = stubBg;
  ctx.fillRect(STUB_X, 0, W - STUB_X, H);

  ctx.fillStyle = "rgba(90, 15, 22, 0.04)";
  for (let y = 18; y < H; y += 26) {
    for (let x = STUB_X + 18; x < W; x += 26) {
      ctx.beginPath();
      ctx.arc(x, y, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Inner hairline double-rule gold frames
  ctx.strokeStyle = "rgba(246, 207, 107, 0.36)";
  ctx.lineWidth = 2;
  roundedRect(ctx, 26, 26, STUB_X - 52, H - 52, 20);
  ctx.stroke();

  ctx.strokeStyle = "rgba(160, 109, 34, 0.32)";
  ctx.lineWidth = 2;
  roundedRect(ctx, STUB_X + 24, 26, W - STUB_X - 50, H - 52, 20);
  ctx.stroke();

  // Dashed ticket perforation line
  ctx.save();
  ctx.setLineDash([12, 11]);
  ctx.strokeStyle = "rgba(138, 92, 34, 0.72)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(STUB_X, NOTCH_R + 10);
  ctx.lineTo(STUB_X, H - NOTCH_R - 10);
  ctx.stroke();
  ctx.restore();

  // Logo emblem
  const logoImg = await loadImage("/assets/img/logo.jpg");
  ctx.save();
  ctx.beginPath();
  ctx.arc(124, 114, 50, 0, Math.PI * 2);
  ctx.fillStyle = "#fbf6eb";
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = "#f6cf6b";
  ctx.stroke();
  ctx.clip();
  if (logoImg) {
    ctx.drawImage(logoImg, 70, 60, 108, 108);
  }
  ctx.restore();

  // Branding (left header)
  ctx.fillStyle = "#f6cf6b";
  ctx.font = 'bold 42px "Titan One", "Poppins", Arial, sans-serif';
  ctx.fillText("HACKASTRA 1.0", 198, 112);
  ctx.fillStyle = "rgba(253, 241, 211, 0.82)";
  ctx.font = '600 18px "Poppins", Arial, sans-serif';
  ctx.fillText("KURUKSHETRA OF CODE", 198, 144);

  // Heading (right side of left header)
  ctx.textAlign = "right";
  ctx.fillStyle = "#f6cf6b";
  ctx.font = '700 20px "Poppins", Arial, sans-serif';
  ctx.fillText("OFFICIAL PARTICIPANT PASS", STUB_X - 70, 108);
  ctx.fillStyle = "rgba(253, 241, 211, 0.68)";
  ctx.font = '600 16px "Poppins", Arial, sans-serif';
  ctx.fillText(team ? "TEAM CONFIRMED" : "VERIFIED ENTRY CREDENTIAL", STUB_X - 70, 138);
  ctx.textAlign = "left";

  // Header divider rule
  ctx.strokeStyle = "rgba(246, 207, 107, 0.28)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(74, 192);
  ctx.lineTo(STUB_X - 70, 192);
  ctx.stroke();

  // Participant full name (large prominent typography)
  ctx.fillStyle = "#fdf1d3";
  ctx.font = 'bold 74px "Titan One", "Poppins", Arial, sans-serif';
  ctx.fillText(truncateText(ctx, String(user.name || "").trim(), STUB_X - 150), 74, 286);

  // College name
  ctx.fillStyle = "#f6cf6b";
  ctx.font = '600 27px "Poppins", Arial, sans-serif';
  ctx.fillText(truncateText(ctx, user.college || "—", STUB_X - 150), 74, 336);

  // Branch and year of study
  const branchYear = [user.branch, user.yearOfStudy].filter(Boolean).join("  ·  ") || "—";
  ctx.fillStyle = "rgba(253, 241, 211, 0.84)";
  ctx.font = '500 23px "Poppins", Arial, sans-serif';
  ctx.fillText(truncateText(ctx, branchYear, STUB_X - 150), 74, 376);

  // 3×2 credential metadata panel
  roundedRect(ctx, 72, 418, STUB_X - 142, 260, 18);
  ctx.fillStyle = "rgba(20, 5, 7, 0.46)";
  ctx.fill();
  ctx.strokeStyle = "rgba(246, 207, 107, 0.3)";
  ctx.lineWidth = 2;
  ctx.stroke();

  const drawField = (x, y, label, value, color, mono, maxW = 350, italic = false) => {
    ctx.fillStyle = "rgba(246, 207, 107, 0.78)";
    ctx.font = '700 16px "Poppins", Arial, sans-serif';
    ctx.fillText(label, x, y);
    ctx.fillStyle = color;
    ctx.font = `${italic ? "italic 500" : "600"} 26px ${mono ? "monospace" : '"Poppins", Arial, sans-serif'}`;
    ctx.fillText(truncateText(ctx, value, maxW), x, y + 36);
  };

  const regDateStr = user.registeredAt
    ? new Date(user.registeredAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "—";
  const selectedTrack = team?.track || user.trackInterest || "Open Innovation";
  const hasTeam = Boolean(team);

  drawField(108, 474, "PARTICIPANT ID", user.participantId || "—", "#f6cf6b", true, 360);
  drawField(516, 474, "REGISTRATION DATE", regDateStr, "#fdf1d3", false, 300);
  drawField(860, 474, "SELECTED TRACK", selectedTrack, "#fdf1d3", false, 390);

  drawField(
    108,
    592,
    "TEAM NAME",
    hasTeam ? team.name : "Not Assigned",
    hasTeam ? "#fdf1d3" : "rgba(253, 241, 211, 0.56)",
    false,
    360,
    !hasTeam
  );
  drawField(
    516,
    592,
    "TEAM ID",
    hasTeam ? team.teamId : "Not Assigned",
    hasTeam ? "#f6cf6b" : "rgba(253, 241, 211, 0.56)",
    hasTeam,
    300,
    !hasTeam
  );
  drawField(
    860,
    592,
    "TEAM LEADER",
    hasTeam ? team.leader?.name || "Not Assigned" : "Not Assigned",
    hasTeam ? "#fdf1d3" : "rgba(253, 241, 211, 0.56)",
    false,
    390,
    !hasTeam
  );

  // Event date & venue footer
  const eventDate = event?.displayDate || "26–27 Feb 2027";
  const rawVenue = event?.venueName || "GL Bajaj Group of Institutions, Mathura";
  const venue = /mathura/i.test(rawVenue) ? rawVenue : `${rawVenue}, Mathura`;
  ctx.strokeStyle = "rgba(246, 207, 107, 0.24)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(74, 714);
  ctx.lineTo(STUB_X - 70, 714);
  ctx.stroke();

  ctx.fillStyle = "#f6cf6b";
  ctx.font = '600 20px "Poppins", Arial, sans-serif';
  ctx.fillText(truncateText(ctx, `${eventDate}  ·  ${venue}`, STUB_X - 390), 74, 756);

  ctx.textAlign = "right";
  ctx.fillStyle = "rgba(253, 241, 211, 0.78)";
  ctx.font = '600 18px "Poppins", Arial, sans-serif';
  ctx.fillText(event?.organizersShort || "ELLUSION × IEEE SB STB15661", STUB_X - 70, 756);

  // RIGHT STUB CONTENT — Branding, QR code, Participant ID, Event date
  ctx.textAlign = "center";
  const stubCenter = STUB_X + (W - STUB_X) / 2;

  ctx.fillStyle = "#5a0f16";
  ctx.font = 'bold 30px "Titan One", "Poppins", Arial, sans-serif';
  ctx.fillText("HACKASTRA 1.0", stubCenter, 112);

  ctx.fillStyle = "#a06d22";
  ctx.font = '700 17px "Poppins", Arial, sans-serif';
  ctx.fillText("KURUKSHETRA OF CODE", stubCenter, 146);

  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    width: 380,
    margin: 2,
    color: { dark: "#180c07", light: "#ffffff" },
    errorCorrectionLevel: "H",
  });
  const qrImg = await loadImage(qrDataUrl);

  roundedRect(ctx, stubCenter - 176, 198, 352, 352, 22);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#5a0f16";
  ctx.lineWidth = 4;
  ctx.stroke();

  if (qrImg) {
    ctx.drawImage(qrImg, stubCenter - 156, 218, 312, 312);
  }

  ctx.fillStyle = "#a06d22";
  ctx.font = '700 15px "Poppins", Arial, sans-serif';
  ctx.fillText("PARTICIPANT ID", stubCenter, 606);

  ctx.fillStyle = "#180c07";
  ctx.font = '700 28px monospace';
  ctx.fillText(user.participantId || "", stubCenter, 646);

  roundedRect(ctx, stubCenter - 172, 686, 344, 66, 14);
  ctx.fillStyle = "#3b080d";
  ctx.fill();
  ctx.strokeStyle = "#e5a93a";
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = "#f6cf6b";
  ctx.font = '700 21px "Poppins", Arial, sans-serif';
  ctx.fillText(eventDate.toUpperCase(), stubCenter, 726);

  ctx.restore();

  // Outer gold border hugging rounded corners & die-cut notches cleanly
  ctx.save();
  traceTicketPath();
  ctx.strokeStyle = "#e5a93a";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/png", 1);
  });
}

export async function downloadPassPng(params) {
  const blob = await renderPassToBlob(params);
  if (!blob) throw new Error("Failed to generate PNG pass.");
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `HackAstra-Pass-${params.user.participantId || "ticket"}.png`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return blob;
}
