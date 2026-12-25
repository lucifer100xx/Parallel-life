import { RECAP_TEMPLATES, type RecapTemplateDefinition } from "@/domain/recap/templates";
import { ILLUSTRATION_PATHS } from "@/domain/events/schema";

export type ExportDimensionKey = "ig_story" | "fb_portrait" | "square" | "landscape";

export const EXPORT_DIMENSIONS: Record<
  ExportDimensionKey,
  { width: number; height: number; labelEn: string; labelBn: string }
> = {
  ig_story: { width: 1080, height: 1920, labelEn: "Instagram Story (1080×1920)", labelBn: "ইনস্টাগ্রাম স্টোরি (১০৮০×১৯২০)" },
  fb_portrait: { width: 1080, height: 1350, labelEn: "Facebook Portrait (1080×1350)", labelBn: "ফেসবুক পোর্ট্রেট (১০৮০×১৩৫০)" },
  square: { width: 1080, height: 1080, labelEn: "Square Card (1080×1080)", labelBn: "স্কয়ার কার্ড (১০৮০×১০৮০)" },
  landscape: { width: 1920, height: 1080, labelEn: "Landscape Banner (1920×1080)", labelBn: "ল্যান্ডস্কেপ (১৯২০×১০৮০)" },
};

export interface CardRenderInput {
  templateSlug: string;
  dimension: ExportDimensionKey;
  locale: "en" | "bn";
  headline: string;
  quote: string;
  displayName: string;
  universeName: string;
  origin: string;
  currentAge: number;
  currentLocation: string;
  archetypeTitle: string | null;
  milestones: Array<{ age: number; title: string }>;
  customAccent?: string;
  customBg?: string;
  fontStyle?: "serif" | "sans";
  portraitUrl?: string | null;
  compositeArtPaths?: string[];
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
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

/**
 * Renders any of the 20 ParallelLife Share Studio templates onto a true-dimension
 * offscreen HTML5 Canvas using native browser HarfBuzz shaping for flawless Bengali text.
 */
export async function renderRecapToPngBlob(input: CardRenderInput): Promise<{
  blob: Blob;
  width: number;
  height: number;
}> {
  if (typeof document !== "undefined" && "fonts" in document) {
    await document.fonts.ready;
  }

  const dim = EXPORT_DIMENSIONS[input.dimension];
  const tpl: RecapTemplateDefinition =
    RECAP_TEMPLATES.find((t) => t.slug === input.templateSlug) ?? RECAP_TEMPLATES[0];

  const canvas = document.createElement("canvas");
  canvas.width = dim.width;
  canvas.height = dim.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  const w = dim.width;
  const h = dim.height;
  const isLandscape = w > h;
  const pad = Math.round(Math.min(w, h) * 0.065);

  const bgStart = input.customBg || tpl.config.bgStart;
  const bgEnd = tpl.config.bgEnd;
  const accent = input.customAccent || tpl.config.accent;
  const secAccent = tpl.config.secondaryAccent;
  const textPrimary = tpl.config.textPrimary;
  const textMuted = tpl.config.textMuted;

  // 1. Background gradient
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, bgStart);
  grad.addColorStop(1, bgEnd);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // 2. Subtle atmospheric glow
  const glow = ctx.createRadialGradient(w * 0.78, h * 0.2, 20, w * 0.78, h * 0.2, Math.max(w, h) * 0.55);
  glow.addColorStop(0, `${accent}33`);
  glow.addColorStop(1, "transparent");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // 3. Outer editorial border frame
  drawRoundedRect(ctx, pad * 0.5, pad * 0.5, w - pad, h - pad, 28);
  ctx.strokeStyle = `${tpl.config.border}66`;
  ctx.lineWidth = 3;
  ctx.stroke();

  // 4. Load artwork (same-origin, export-safe — supports multi-world composite montage!)
  const artSrc = ILLUSTRATION_PATHS[tpl.config.artKey] || ILLUSTRATION_PATHS["hero-crossroads"];
  const compositePaths =
    input.compositeArtPaths && input.compositeArtPaths.length >= 2
      ? input.compositeArtPaths.slice(0, 3)
      : null;

  const [artImg, portraitImg, compositeImgs] = await Promise.all([
    loadImage(artSrc),
    input.portraitUrl ? loadImage(input.portraitUrl) : Promise.resolve(null),
    compositePaths ? Promise.all(compositePaths.map(loadImage)) : Promise.resolve(null),
  ]);

  const titleFontFamily =
    input.fontStyle === "sans"
      ? '"Noto Sans Bengali", "Plus Jakarta Sans", sans-serif'
      : '"Cormorant Garamond", "Noto Sans Bengali", Georgia, serif';
  const bodyFontFamily = '"Noto Sans Bengali", "Plus Jakarta Sans", sans-serif';

  // Header brand bar
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.ellipse(pad + 18, pad + 18, 16, 9, -0.45, 0, Math.PI * 2);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.font = `600 ${Math.round(Math.min(w, h) * 0.028)}px ${bodyFontFamily}`;
  ctx.fillStyle = textPrimary;
  ctx.fillText("ParallelLife", pad + 46, pad + 26);

  ctx.font = `500 ${Math.round(Math.min(w, h) * 0.02)}px ${bodyFontFamily}`;
  ctx.fillStyle = secAccent;
  const tplTitle = input.locale === "bn" ? tpl.nameBn : tpl.nameEn;
  const tplW = ctx.measureText(tplTitle).width;
  ctx.fillText(tplTitle, w - pad - tplW, pad + 26);

  // 5. Artwork panel
  const artX = pad;
  const artY = pad + 56;
  const artW = isLandscape ? Math.round((w - pad * 2.5) * 0.48) : w - pad * 2;
  const artH = isLandscape ? h - pad * 2 - 125 : Math.round(h * 0.34);

  if (compositeImgs && compositeImgs.every(Boolean)) {
    ctx.save();
    drawRoundedRect(ctx, artX, artY, artW, artH, 24);
    ctx.clip();
    const sliceW = artW / compositeImgs.length;
    compositeImgs.forEach((img, idx) => {
      if (!img) return;
      const sx = artX + idx * sliceW;
      const scale = Math.max((sliceW + 30) / img.width, artH / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, artY, sliceW + 2, artH);
      ctx.clip();
      ctx.drawImage(img, sx + (sliceW - dw) / 2, artY + (artH - dh) / 2, dw, dh);
      ctx.restore();
    });
    const scrim = ctx.createLinearGradient(0, artY + artH * 0.5, 0, artY + artH);
    scrim.addColorStop(0, "transparent");
    scrim.addColorStop(1, "rgba(15, 14, 26, 0.78)");
    ctx.fillStyle = scrim;
    ctx.fillRect(artX, artY, artW, artH);
    ctx.restore();

    drawRoundedRect(ctx, artX, artY, artW, artH, 24);
    ctx.strokeStyle = `${accent}55`;
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (artImg) {
    ctx.save();
    drawRoundedRect(ctx, artX, artY, artW, artH, 24);
    ctx.clip();
    const scale = Math.max(artW / artImg.width, artH / artImg.height);
    const drawW = artImg.width * scale;
    const drawH = artImg.height * scale;
    ctx.drawImage(artImg, artX + (artW - drawW) / 2, artY + (artH - drawH) / 2, drawW, drawH);

    // Cinematic bottom scrim on artwork
    const scrim = ctx.createLinearGradient(0, artY + artH * 0.5, 0, artY + artH);
    scrim.addColorStop(0, "transparent");
    scrim.addColorStop(1, "rgba(15, 14, 26, 0.78)");
    ctx.fillStyle = scrim;
    ctx.fillRect(artX, artY, artW, artH);
    ctx.restore();

    drawRoundedRect(ctx, artX, artY, artW, artH, 24);
    ctx.strokeStyle = `${accent}55`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Optional circular portrait badge
  if (portraitImg) {
    const pSize = Math.round(Math.min(w, h) * 0.11);
    const px = artX + 24;
    const py = artY + artH - pSize - 24;
    ctx.save();
    ctx.beginPath();
    ctx.arc(px + pSize / 2, py + pSize / 2, pSize / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(portraitImg, px, py, pSize, pSize);
    ctx.restore();
    ctx.beginPath();
    ctx.arc(px + pSize / 2, py + pSize / 2, pSize / 2, 0, Math.PI * 2);
    ctx.strokeStyle = secAccent;
    ctx.lineWidth = 4;
    ctx.stroke();
  }

  // 6. Content area (right column on landscape, below art on portrait/square)
  const contentX = isLandscape ? artX + artW + Math.round(pad * 0.65) : pad;
  let cursorY = isLandscape ? artY + 34 : artY + artH + 54;
  const contentW = isLandscape ? w - contentX - pad : w - pad * 2;

  // Archetype pill
  if (input.archetypeTitle) {
    ctx.font = `600 ${Math.round(Math.min(w, h) * 0.022)}px ${bodyFontFamily}`;
    const pillText = input.archetypeTitle.toUpperCase();
    const pillW = Math.min(contentW, ctx.measureText(pillText).width + 44);
    drawRoundedRect(ctx, contentX, cursorY - 28, pillW, 42, 21);
    ctx.fillStyle = `${accent}26`;
    ctx.fill();
    ctx.strokeStyle = `${accent}99`;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = secAccent;
    ctx.fillText(pillText, contentX + 22, cursorY);
    cursorY += 56;
  }

  // Main Headline
  const headlineSize = Math.round(Math.min(w, h) * (isLandscape ? 0.052 : 0.056));
  ctx.font = `700 ${headlineSize}px ${titleFontFamily}`;
  ctx.fillStyle = textPrimary;
  const headlineLines = wrapTextLines(ctx, input.headline, contentW, 3);
  for (const line of headlineLines) {
    ctx.fillText(line, contentX, cursorY);
    cursorY += Math.round(headlineSize * 1.18);
  }

  // Identity & Location subtitle
  cursorY += 10;
  const metaSize = Math.round(Math.min(w, h) * 0.024);
  ctx.font = `500 ${metaSize}px ${bodyFontFamily}`;
  ctx.fillStyle = textMuted;
  const metaLine = `${input.displayName} • ${input.universeName} • ${
    input.locale === "bn" ? `বয়স ${input.currentAge}` : `Age ${input.currentAge}`
  }`;
  ctx.fillText(metaLine.slice(0, 68), contentX, cursorY);
  cursorY += Math.round(metaSize * 1.5);
  ctx.fillStyle = secAccent;
  ctx.fillText(`${input.origin} → ${input.currentLocation}`.slice(0, 68), contentX, cursorY);
  cursorY += 44;

  // Quote box
  const quoteSize = Math.round(Math.min(w, h) * 0.026);
  ctx.font = `italic 500 ${quoteSize}px ${bodyFontFamily}`;
  const quoteLines = wrapTextLines(ctx, input.quote, contentW - 48, 4);
  const quoteBoxH = Math.max(92, quoteLines.length * Math.round(quoteSize * 1.4) + 38);

  drawRoundedRect(ctx, contentX, cursorY, contentW, quoteBoxH, 18);
  ctx.fillStyle = tpl.config.cardBg;
  ctx.fill();
  ctx.strokeStyle = `${accent}66`;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = textPrimary;
  let qY = cursorY + Math.round(quoteSize * 1.35) + 8;
  for (const line of quoteLines) {
    ctx.fillText(line, contentX + 24, qY);
    qY += Math.round(quoteSize * 1.4);
  }
  cursorY += quoteBoxH + 34;

  // Visible Milestones list (if space allows)
  const visibleMilestones = input.milestones.slice(0, h >= 1350 ? 4 : 3);
  if (visibleMilestones.length > 0 && cursorY + 120 < h - pad - 60) {
    ctx.font = `600 ${Math.round(Math.min(w, h) * 0.02)}px ${bodyFontFamily}`;
    ctx.fillStyle = secAccent;
    ctx.fillText(
      input.locale === "bn" ? "উল্লেখযোগ্য মাইলফলক" : "KEY TURNING POINTS",
      contentX,
      cursorY
    );
    cursorY += 32;

    const itemSize = Math.round(Math.min(w, h) * 0.023);
    ctx.font = `500 ${itemSize}px ${bodyFontFamily}`;
    for (const m of visibleMilestones) {
      if (cursorY > h - pad - 75) break;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(contentX + 10, cursorY - 7, 5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = textPrimary;
      const prefix = input.locale === "bn" ? `বয়স ${m.age}: ` : `Age ${m.age}: `;
      ctx.fillText(`${prefix}${m.title}`.slice(0, 62), contentX + 28, cursorY);
      cursorY += Math.round(itemSize * 1.65);
    }
  }

  // Footer fictional disclaimer + watermark
  const footerY = h - pad + 4;
  ctx.font = `500 ${Math.round(Math.min(w, h) * 0.0175)}px ${bodyFontFamily}`;
  ctx.fillStyle = textMuted;
  const notice =
    input.locale === "bn"
      ? "কাল্পনিক সিমুলেশন • ParallelLife — একটি জীবন। অসংখ্য সম্ভাবনা।"
      : "Fictional Simulation • ParallelLife — One life. Infinite possibilities.";
  ctx.fillText(notice, pad, footerY);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((b) => {
      if (b) resolve(b);
      else reject(new Error("PNG encoding failed"));
    }, "image/png");
  });

  return { blob, width: w, height: h };
}

/**
 * Exports a short animated cinematic video recap (WebM) using HTML5 Canvas captureStream + MediaRecorder
 * when supported by the user's browser, while keeping static PNG export universally available.
 */
export async function renderAnimatedRecapWebmBlob(
  input: CardRenderInput,
  durationMs = 4200
): Promise<{ blob: Blob; mimeType: string } | null> {
  if (typeof window === "undefined" || typeof MediaRecorder === "undefined") {
    return null;
  }

  const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
    ? "video/webm;codecs=vp9"
    : MediaRecorder.isTypeSupported("video/webm")
    ? "video/webm"
    : null;
  if (!mimeType) return null;

  const { blob: basePng } = await renderRecapToPngBlob({
    ...input,
    dimension: input.dimension === "landscape" ? "landscape" : "ig_story",
  });
  const baseUrl = URL.createObjectURL(basePng);
  const baseImg = await loadImage(baseUrl);
  URL.revokeObjectURL(baseUrl);
  if (!baseImg) return null;

  const w = Math.min(720, baseImg.width);
  const h = Math.round((baseImg.height / baseImg.width) * w);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx || typeof canvas.captureStream !== "function") return null;

  const stream = canvas.captureStream(24);
  const recorder = new MediaRecorder(stream, { mimeType });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  const particles = Array.from({ length: 28 }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: 1.5 + Math.random() * 2.4,
    vy: -0.6 - Math.random() * 0.8,
  }));

  const done = new Promise<Blob>((resolve) => {
    recorder.onstop = () => resolve(new Blob(chunks, { type: mimeType }));
  });

  recorder.start();
  const started = performance.now();

  await new Promise<void>((resolve) => {
    const step = (now: number) => {
      const elapsed = now - started;
      const progress = Math.min(1, elapsed / durationMs);
      const scale = 1 + progress * 0.05;

      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(scale, scale);
      ctx.translate(-w / 2, -h / 2);
      ctx.drawImage(baseImg, 0, 0, w, h);
      ctx.restore();

      for (const p of particles) {
        p.y += p.vy;
        if (p.y < -6) p.y = h + 6;
        ctx.fillStyle = "rgba(245, 196, 120, 0.55)";
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (elapsed < durationMs) {
        requestAnimationFrame(step);
      } else {
        recorder.stop();
        resolve();
      }
    };
    requestAnimationFrame(step);
  });

  const videoBlob = await done;
  return { blob: videoBlob, mimeType };
}
