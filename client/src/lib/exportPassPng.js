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
  const H = 840;
  const STUB_X = 1360;
  const NOTCH_R = 32;

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Outer transparent canvas with clipped ticket shape + notches
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(40, 0);
  ctx.lineTo(STUB_X - NOTCH_R, 0);
  ctx.arc(STUB_X, 0, NOTCH_R, Math.PI, 0, true);
  ctx.lineTo(W - 40, 0);
  ctx.quadraticCurveTo(W, 0, W, 40);
  ctx.lineTo(W, H - 40);
  ctx.quadraticCurveTo(W, H, W - 40, H);
  ctx.lineTo(STUB_X + NOTCH_R, H);
  ctx.arc(STUB_X, H, NOTCH_R, 0, Math.PI, true);
  ctx.lineTo(40, H);
  ctx.quadraticCurveTo(0, H, 0, H - 40);
  ctx.lineTo(0, 40);
  ctx.quadraticCurveTo(0, 0, 40, 0);
  ctx.closePath();
  ctx.clip();

  // Main background gradient (obsidian -> maroon -> crimson glow)
  const bg = ctx.createLinearGradient(0, 0, STUB_X, H);
  bg.addColorStop(0, "#180c07");
  bg.addColorStop(0.55, "#3b080d");
  bg.addColorStop(1, "#7b151c");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, STUB_X, H);

  // Subtle decorative glow orb
  const glow = ctx.createRadialGradient(260, 120, 10, 260, 120, 520);
  glow.addColorStop(0, "rgba(246, 207, 107, 0.22)");
  glow.addColorStop(1, "rgba(246, 207, 107, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, STUB_X, H);

  // Subtle halftone dots across main ticket
  ctx.fillStyle = "rgba(246, 207, 107, 0.075)";
  for (let y = 26; y < H; y += 36) {
    for (let x = 26; x < STUB_X; x += 36) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Right Stub background (warm parchment cream)
  const stubGrad = ctx.createLinearGradient(STUB_X, 0, W, H);
  stubGrad.addColorStop(0, "#fdf1d3");
  stubGrad.addColorStop(1, "#f0dba8");
  ctx.fillStyle = stubGrad;
  ctx.fillRect(STUB_X, 0, W - STUB_X, H);

  // Gold accent bar along top edge
  ctx.fillStyle = "#f6cf6b";
  ctx.fillRect(0, 0, STUB_X, 14);
  ctx.fillStyle = "#8c1a20";
  ctx.fillRect(STUB_X, 0, W - STUB_X, 14);

  // Inner subtle gold border on main ticket
  ctx.strokeStyle = "rgba(246, 207, 107, 0.38)";
  ctx.lineWidth = 3;
  roundedRect(ctx, 34, 38, STUB_X - 70, H - 76, 26);
  ctx.stroke();

  // Dashed tear line
  ctx.save();
  ctx.setLineDash([14, 12]);
  ctx.strokeStyle = "#a06d22";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(STUB_X, NOTCH_R + 12);
  ctx.lineTo(STUB_X, H - NOTCH_R - 12);
  ctx.stroke();
  ctx.restore();

  // Load & draw circular HackAstra logo emblem
  const logoImg = await loadImage("/assets/img/logo.jpg");
  ctx.save();
  ctx.beginPath();
  ctx.arc(138, 134, 62, 0, Math.PI * 2);
  ctx.fillStyle = "#fbf6eb";
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = "#f6cf6b";
  ctx.stroke();
  ctx.clip();
  if (logoImg) {
    ctx.drawImage(logoImg, 72, 68, 132, 132);
  }
  ctx.restore();

  // Header brand text
  ctx.fillStyle = "#f6cf6b";
  ctx.font = 'bold 48px "Titan One", "Poppins", Arial, sans-serif';
  ctx.fillText("HACKASTRA 1.0", 228, 128);
  ctx.fillStyle = "#fdf1d3";
  ctx.font = '600 22px "Poppins", Arial, sans-serif';
  ctx.fillText("KURUKSHETRA OF CODE  ·  OFFICIAL PARTICIPANT PASS", 228, 166);

  // Status pill (top-right of main body)
  const statusText = team ? "TEAM CONFIRMED" : "REGISTERED";
  const statusBg = team ? "#1e6b43" : "#2f4aa8";
  roundedRect(ctx, STUB_X - 290, 96, 224, 50, 25);
  ctx.fillStyle = statusBg;
  ctx.fill();
  ctx.strokeStyle = "#f6cf6b";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = "#fdf1d3";
  ctx.font = '700 18px "Poppins", Arial, sans-serif';
  ctx.textAlign = "center";
  ctx.fillText(statusText, STUB_X - 178, 128);
  ctx.textAlign = "left";

  // Divider line
  ctx.strokeStyle = "rgba(246, 207, 107, 0.28)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(76, 232);
  ctx.lineTo(STUB_X - 70, 232);
  ctx.stroke();

  // Participant Label & Prominent Name
  ctx.fillStyle = "#e5a93a";
  ctx.font = '700 20px "Poppins", Arial, sans-serif';
  ctx.fillText("PARTICIPANT", 80, 294);

  ctx.fillStyle = "#fdf1d3";
  ctx.font = 'bold 78px "Titan One", "Poppins", Arial, sans-serif';
  ctx.fillText(truncateText(ctx, user.name.toUpperCase(), STUB_X - 160), 80, 384);

  // Subline (college · branch · year)
  const subParts = [user.college, user.branch, user.yearOfStudy].filter(Boolean);
  ctx.fillStyle = "rgba(253, 241, 211, 0.85)";
  ctx.font = '500 26px "Poppins", Arial, sans-serif';
  ctx.fillText(truncateText(ctx, subParts.join("  ·  "), STUB_X - 160), 80, 434);

  // Info Boxes Row (Participant ID, Reg Date, Team Info)
  const regDateStr = user.registeredAt
    ? new Date(user.registeredAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    : "—";

  const drawField = (x, y, label, val, accentColor = "#f6cf6b", maxW = 340) => {
    ctx.fillStyle = "rgba(246, 207, 107, 0.78)";
    ctx.font = '700 17px "Poppins", Arial, sans-serif';
    ctx.fillText(label, x, y);
    ctx.fillStyle = accentColor;
    ctx.font = '700 30px "Poppins", monospace';
    ctx.fillText(truncateText(ctx, val, maxW), x, y + 40);
  };

  // Light panel behind metadata grid
  roundedRect(ctx, 76, 488, STUB_X - 146, 210, 22);
  ctx.fillStyle = "rgba(24, 12, 7, 0.52)";
  ctx.fill();
  ctx.strokeStyle = "rgba(246, 207, 107, 0.3)";
  ctx.lineWidth = 2;
  ctx.stroke();

  drawField(110, 540, "PARTICIPANT ID", user.participantId || "—", "#f6cf6b", 380);
  drawField(530, 540, "REGISTERED ON", regDateStr, "#fdf1d3", 280);
  drawField(850, 540, "TRACK", (team?.track || user.trackInterest || "Open Innovation"), "#fdf1d3", 380);

  if (team) {
    drawField(110, 636, "TEAM NAME", team.name, "#f6cf6b", 380);
    drawField(530, 636, "TEAM ID", team.teamId, "#fdf1d3", 280);
    drawField(850, 636, "TEAM LEADER", `${team.leader?.name || "—"}${team.isLeader ? " (YOU)" : ""}`, "#fdf1d3", 380);
  } else {
    drawField(110, 636, "TEAM STATUS", "Solo — Join or Create a Team", "#fdf1d3", 680);
  }

  // Bottom credit strip
  ctx.fillStyle = "rgba(253, 241, 211, 0.72)";
  ctx.font = '600 20px "Poppins", Arial, sans-serif';
  ctx.fillText(
    `${event?.displayDate || "26–27 Feb 2027"}  ·  ${event?.venueName || "GL Bajaj Group of Institutions"}, Mathura  ·  ELLUSION × IEEE SB STB15661`,
    80,
    760
  );

  // Right Stub Content
  ctx.textAlign = "center";
  const stubCenter = STUB_X + (W - STUB_X) / 2;

  ctx.fillStyle = "#5a0f16";
  ctx.font = 'bold 28px "Titan One", "Poppins", Arial, sans-serif';
  ctx.fillText("SCAN TO VERIFY", stubCenter, 108);

  ctx.fillStyle = "#a06d22";
  ctx.font = '700 18px "Poppins", Arial, sans-serif';
  ctx.fillText("CHECK-IN GATE PASS", stubCenter, 142);

  // Real scannable QR code
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    width: 380,
    margin: 2,
    color: { dark: "#180c07", light: "#ffffff" },
    errorCorrectionLevel: "H",
  });
  const qrImg = await loadImage(qrDataUrl);

  roundedRect(ctx, stubCenter - 185, 190, 370, 370, 24);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#180c07";
  ctx.lineWidth = 5;
  ctx.stroke();

  if (qrImg) {
    ctx.drawImage(qrImg, stubCenter - 165, 210, 330, 330);
  }

  ctx.fillStyle = "#180c07";
  ctx.font = '700 26px monospace';
  ctx.fillText(user.participantId || "", stubCenter, 616);

  ctx.fillStyle = "#5a0f16";
  ctx.font = '700 18px "Poppins", Arial, sans-serif';
  ctx.fillText(user.verificationCode || "", stubCenter, 654);

  roundedRect(ctx, stubCenter - 170, 692, 340, 62, 16);
  ctx.fillStyle = "#3b080d";
  ctx.fill();
  ctx.fillStyle = "#f6cf6b";
  ctx.font = '700 22px "Poppins", Arial, sans-serif';
  ctx.fillText(event?.displayDate || "26–27 FEB 2027", stubCenter, 731);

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
