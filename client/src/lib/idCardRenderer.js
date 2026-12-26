/**
 * Ultra-HD Canvas2D card face & true 4K UHD (3840 × 2880) composite PNG renderer
 * powered directly by the sharpened alpha-transparent WebP Front, Back & Strap artwork.
 */
import {
  CARD_DIMENSIONS,
  EXPORT_4K_SIZE,
  FRONT_PHOTO_WINDOW,
  FRONT_PILL_RECTS,
} from "./idCardConfig.js";

const imageCache = new Map();

export function loadCachedImage(src) {
  if (!src) return Promise.resolve(null);
  if (imageCache.has(src)) return imageCache.get(src);
  const promise = new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.decoding = "async";
    img.onload = async () => {
      try {
        if (img.decode) await img.decode();
      } catch {
        // Ignore if already rasterized
      }
      resolve(img);
    };
    img.onerror = () => {
      imageCache.delete(src);
      resolve(null);
    };
    img.src = src;
  });
  imageCache.set(src, promise);
  return promise;
}

export async function ensureCardFontsLoaded() {
  if (typeof document === "undefined" || !document.fonts?.load) return;
  try {
    await Promise.allSettled([
      document.fonts.load('700 48px "Cinzel"'),
      document.fonts.load('600 40px "Poppins"'),
      document.fonts.load('700 44px "Poppins"'),
    ]);
  } catch {
    // Fallback to system fonts if offline
  }
}

export async function loadBaseCardAssets() {
  await ensureCardFontsLoaded();
  const [frontArt, backArt, strapArt] = await Promise.all([
    loadCachedImage("/assets/img/id-card-front.webp"),
    loadCachedImage("/assets/img/id-card-back.webp"),
    loadCachedImage("/assets/img/id-card-strap.webp"),
  ]);
  return { frontArt, backArt, strapArt };
}

function drawCoverImage(ctx, img, x, y, w, h, focalY = 0.2) {
  const ir = img.width / img.height;
  const br = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.width;
  let sh = img.height;
  if (ir > br) {
    sw = img.height * br;
    sx = (img.width - sw) / 2;
  } else {
    sh = img.width / br;
    sy = (img.height - sh) * focalY;
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function truncate(ctx, text, maxWidth) {
  const str = String(text || "");
  if (ctx.measureText(str).width <= maxWidth) return str;
  let out = str;
  while (out.length > 0 && ctx.measureText(`${out}…`).width > maxWidth) {
    out = out.slice(0, -1);
  }
  return `${out}…`;
}

function fitFontSize(ctx, text, weight, family, startSize, minSize, maxWidth) {
  let size = startSize;
  while (size > minSize) {
    ctx.font = `${weight} ${size}px ${family}`;
    if (ctx.measureText(text).width <= maxWidth) return size;
    size -= 2;
  }
  return minSize;
}

/* ==================== HD FRONT FACE RENDERER ==================== */
export async function renderCardFront(canvas, data, _options, assets, targetSize) {
  const W = targetSize?.width || CARD_DIMENSIONS.width;
  const H = targetSize?.height || CARD_DIMENSIONS.height;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const scaleRatio = W / 1240;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.clearRect(0, 0, W, H);

  const photoImg = data?.photoDataUrl ? await loadCachedImage(data.photoDataUrl) : null;

  // 1. Attendee photo or crisp monogram BEHIND transparent Mughal-arch cutout window
  const wx = Math.round(FRONT_PHOTO_WINDOW.x * W);
  const wy = Math.round(FRONT_PHOTO_WINDOW.y * H);
  const ww = Math.round(FRONT_PHOTO_WINDOW.w * W);
  const wh = Math.round(FRONT_PHOTO_WINDOW.h * H);

  ctx.save();
  ctx.beginPath();
  ctx.rect(wx, wy, ww, wh);
  ctx.clip();

  if (photoImg) {
    drawCoverImage(ctx, photoImg, wx, wy, ww, wh, 0.2);
  } else {
    const pGrad = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    pGrad.addColorStop(0, "#fffaf0");
    pGrad.addColorStop(1, "#f2e2bc");
    ctx.fillStyle = pGrad;
    ctx.fillRect(wx, wy, ww, wh);

    const initials = String(data?.name || "")
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join("");

    if (initials) {
      ctx.fillStyle = "rgba(106, 16, 23, 0.9)";
      ctx.font = `700 ${Math.round(134 * scaleRatio)}px "Cinzel", Georgia, serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(initials, wx + ww / 2, wy + wh * 0.58);
    } else {
      const cx = wx + ww / 2;
      const cy = wy + wh * 0.52;
      ctx.fillStyle = "rgba(122, 24, 30, 0.2)";
      ctx.beginPath();
      ctx.arc(cx, cy - 58 * scaleRatio, 56 * scaleRatio, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy + 128 * scaleRatio, 122 * scaleRatio, Math.PI * 1.12, -Math.PI * 0.12);
      ctx.fill();

      ctx.fillStyle = "rgba(92, 24, 24, 0.65)";
      ctx.font = `700 ${Math.round(22 * scaleRatio)}px "Poppins", Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("UPLOAD PHOTO", cx, wy + wh * 0.84);
    }
  }
  ctx.restore();

  // 2. Ultra-HD Front WebP artwork right on top (gold Mughal arch masks photo cleanly)
  if (assets?.frontArt) {
    ctx.drawImage(assets.frontArt, 0, 0, W, H);
  }

  // 3. Crisp dynamic participant fields inside the 6 cream pill slots
  FRONT_PILL_RECTS.forEach((pill) => {
    const rawVal = String(data?.[pill.key] || "").trim();
    if (!rawVal) return;

    const px = Math.round(pill.x * W);
    const py = Math.round(pill.y * H);
    const pw = Math.round(pill.w * W);
    const ph = Math.round(pill.h * H);
    const pr = ph / 2;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px + 3, py + 3, pw - 6, ph - 6, pr - 2);
    const g = ctx.createLinearGradient(px, py, px, py + ph);
    g.addColorStop(0, "#fdebb7");
    g.addColorStop(1, "#f7e2a8");
    ctx.fillStyle = g;
    ctx.fill();

    const isId = pill.key === "participantId";
    const isName = pill.key === "name";
    const textVal = isId ? rawVal.toUpperCase() : rawVal;
    const family = isId
      ? 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace'
      : '"Poppins", Arial, sans-serif';
    const weight = "700";
    const startSize = Math.round((isName ? 38 : 34) * scaleRatio);
    const minSize = Math.max(14, Math.round(22 * scaleRatio));
    const maxTextW = pw - Math.round(52 * scaleRatio);
    const size = fitFontSize(ctx, textVal, weight, family, startSize, minSize, maxTextW);

    ctx.fillStyle = "#2b0508";
    ctx.font = `${weight} ${size}px ${family}`;
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(truncate(ctx, textVal, maxTextW), px + Math.round(26 * scaleRatio), py + ph / 2 + 1.2 * scaleRatio);
    ctx.restore();
  });
}

/* ==================== HD BACK FACE RENDERER ==================== */
export async function renderCardBack(canvas, _data, _options, assets, targetSize) {
  const W = targetSize?.width || CARD_DIMENSIONS.width;
  const H = targetSize?.height || CARD_DIMENSIONS.height;
  if (canvas.width !== W) canvas.width = W;
  if (canvas.height !== H) canvas.height = H;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.clearRect(0, 0, W, H);
  if (assets?.backArt) {
    ctx.drawImage(assets.backArt, 0, 0, W, H);
  }
}

/* Realistic shaded gold swivel lobster-clasp hook for the 4K PNG export */
function drawGoldSwivelHook(ctx, cx, strapBotY, cardTopY, strapW) {
  const midH = cardTopY - strapBotY;
  ctx.save();
  ctx.shadowColor = "rgba(0, 0, 0, 0.52)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;

  const goldH = ctx.createLinearGradient(cx - strapW * 0.55, 0, cx + strapW * 0.55, 0);
  goldH.addColorStop(0, "#6d4610");
  goldH.addColorStop(0.22, "#e8b94d");
  goldH.addColorStop(0.45, "#fff2bd");
  goldH.addColorStop(0.72, "#d8a136");
  goldH.addColorStop(1, "#5c390b");

  // 1. Wide crimped strap clamp gripping bottom of velvet lanyard
  const clampH = Math.round(midH * 0.28);
  const clampW = strapW + 30;
  ctx.fillStyle = goldH;
  ctx.beginPath();
  ctx.roundRect(cx - clampW / 2, strapBotY - 12, clampW, clampH, 16);
  ctx.fill();

  // Horizontal crimp grooves
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(92, 57, 11, 0.55)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - clampW / 2 + 12, strapBotY + clampH * 0.34 - 12);
  ctx.lineTo(cx + clampW / 2 - 12, strapBotY + clampH * 0.34 - 12);
  ctx.moveTo(cx - clampW / 2 + 12, strapBotY + clampH * 0.68 - 12);
  ctx.lineTo(cx + clampW / 2 - 12, strapBotY + clampH * 0.68 - 12);
  ctx.stroke();

  // 2. Curved trapezoidal D-ring wire bail
  const bailTopY = strapBotY + clampH - 18;
  const bailBotY = bailTopY + Math.round(midH * 0.26);
  ctx.strokeStyle = goldH;
  ctx.lineWidth = 22;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - strapW * 0.42, bailTopY);
  ctx.lineTo(cx - strapW * 0.28, bailBotY - 10);
  ctx.quadraticCurveTo(cx, bailBotY + 12, cx + strapW * 0.28, bailBotY - 10);
  ctx.lineTo(cx + strapW * 0.42, bailTopY);
  ctx.stroke();

  // 3. Barrel swivel collar
  const swY = bailBotY - 2;
  const swH = Math.round(midH * 0.16);
  ctx.fillStyle = goldH;
  ctx.beginPath();
  ctx.roundRect(cx - 34, swY, 68, swH, 14);
  ctx.fill();
  ctx.strokeStyle = "#fff1b8";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx - 28, swY + swH * 0.5);
  ctx.lineTo(cx + 28, swY + swH * 0.5);
  ctx.stroke();

  // 4. Teardrop lobster-clasp hook curving cleanly onto card top grommet
  const hookTopY = swY + swH - 4;
  const hookBotY = cardTopY + 34;
  ctx.strokeStyle = goldH;
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.moveTo(cx - 6, hookTopY);
  ctx.bezierCurveTo(cx - 54, hookTopY + 28, cx - 54, hookBotY - 6, cx, hookBotY);
  ctx.bezierCurveTo(cx + 50, hookBotY - 6, cx + 48, hookTopY + 36, cx + 18, hookTopY + 20);
  ctx.stroke();

  // Spring-gate thumb lever notch
  ctx.strokeStyle = "#6d4610";
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(cx + 28, hookTopY + 22);
  ctx.lineTo(cx + 48, hookTopY + 6);
  ctx.stroke();

  // 5. Card top rim gold mounting grommet
  ctx.fillStyle = goldH;
  ctx.beginPath();
  ctx.roundRect(cx - 48, cardTopY - 8, 96, 30, 15);
  ctx.fill();
  ctx.fillStyle = "#2b0c10";
  ctx.beginPath();
  ctx.roundRect(cx - 28, cardTopY + 1, 56, 12, 6);
  ctx.fill();

  ctx.restore();
}

/* ==================== TRUE 4K UHD (3840 × 2880) COMPOSITE PNG EXPORT ==================== */
export async function renderCompositeStudioCanvas({ data, options, assets }) {
  const loadedAssets = assets || (await loadBaseCardAssets());
  const frontCanvas = document.createElement("canvas");
  const backCanvas = document.createElement("canvas");
  await Promise.all([
    renderCardFront(frontCanvas, data, options, loadedAssets, CARD_DIMENSIONS),
    renderCardBack(backCanvas, data, options, loadedAssets, CARD_DIMENSIONS),
  ]);

  const CW = EXPORT_4K_SIZE.width;
  const CH = EXPORT_4K_SIZE.height;
  const out = document.createElement("canvas");
  out.width = CW;
  out.height = CH;
  const ctx = out.getContext("2d");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  // Rich crimson-obsidian studio spotlight backdrop
  const bg = ctx.createRadialGradient(CW / 2, CH * 0.48, 220, CW / 2, CH * 0.5, CW * 0.65);
  bg.addColorStop(0, "#54111a");
  bg.addColorStop(0.55, "#23070b");
  bg.addColorStop(1, "#0b0204");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, CW, CH);

  ctx.fillStyle = "rgba(246, 207, 107, 0.05)";
  for (let y = 26; y < CH; y += 52) {
    for (let x = 26; x < CW; x += 52) {
      ctx.beginPath();
      ctx.arc(x, y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // True 1:1 natural proportion full crimson lanyard strap + full 3D gold swivel hook + full HD card
  const cardH = 1820;
  const cardW = Math.round(cardH * CARD_DIMENSIONS.aspect); // 1131px wide per card!
  const gap = 460;
  const startX = Math.round((CW - (cardW * 2 + gap)) / 2);
  const strapH = 560; // Full uncropped strap from top filigree down to golden laurel (A)
  const strapW = loadedAssets.strapArt
    ? Math.round(strapH * (loadedAssets.strapArt.width / loadedAssets.strapArt.height))
    : 232;
  const cardY = 780;

  const drawHangingCard = (canvasImg, x, label) => {
    const cx = x + cardW / 2;

    // 1. Full crisp 1:1 lanyard strap showing IEEE STB15661, ELLUSION, and (A) laurel clearly
    if (loadedAssets.strapArt) {
      ctx.save();
      ctx.shadowColor = "rgba(0,0,0,0.52)";
      ctx.shadowBlur = 42;
      ctx.drawImage(loadedAssets.strapArt, cx - strapW / 2, 0, strapW, strapH);
      ctx.restore();
    }

    // 2. Full HD card with deep studio elevation shadow
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.62)";
    ctx.shadowBlur = 72;
    ctx.shadowOffsetY = 38;
    ctx.drawImage(canvasImg, x, cardY, cardW, cardH);
    ctx.restore();

    // 3. Realistic 3D-shaded gold swivel lobster-clasp hook connecting strap to card top grommet
    drawGoldSwivelHook(ctx, cx, strapH, cardY, strapW);

    // 4. Crisp FRONT / BACK caption
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(246, 207, 107, 0.94)";
    ctx.font = '700 42px "Cinzel", Georgia, serif';
    ctx.fillText(label, cx, cardY + cardH + 78);
  };

  drawHangingCard(frontCanvas, startX, "FRONT");
  drawHangingCard(backCanvas, startX + cardW + gap, "BACK");

  // Subtle 4K footer strip
  ctx.textAlign = "center";
  ctx.fillStyle = "#f6cf6b";
  ctx.font = '700 44px "Cinzel", Georgia, serif';
  ctx.fillText("HACKASTRA 1.0  ·  KURUKSHETRA OF CODE", CW / 2, CH - 118);
  ctx.fillStyle = "rgba(253, 241, 211, 0.78)";
  ctx.font = '500 32px "Poppins", Arial, sans-serif';
  ctx.fillText("ELLUSION × GL Bajaj Group of Institutions, Mathura  ·  IEEE Student Branch STB15661  ·  26–27 Feb 2027", CW / 2, CH - 58);

  return out;
}

export async function downloadStudioPassPng({ data, options, assets }) {
  const out = await renderCompositeStudioCanvas({ data, options, assets });
  return new Promise((resolve, reject) => {
    out.toBlob((blob) => {
      if (!blob) return reject(new Error("Could not generate 4K PNG pass."));
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `HackAstra-ID-4K-${data?.participantId || "pass"}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      resolve(blob);
    }, "image/png", 1);
  });
}
