"use client";

import React, { useEffect, useRef } from "react";
import type { SceneAssetDefinition } from "@/domain/scenes/catalog";

interface CompositeLifeArtworkProps {
  scenes: [SceneAssetDefinition, SceneAssetDefinition, SceneAssetDefinition];
  title: string;
  subtitle: string;
  quote: string;
  fictionalBadge: string;
  animate?: boolean;
  className?: string;
}

function loadImg(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

/**
 * Composes 3 personalized life chapters (Childhood Origin -> Pivotal Turning Point -> Alternate Adult Horizon)
 * into a single seamless animated panoramic artwork with golden atmospheric dust and feathered transitions.
 */
export function CompositeLifeArtwork({
  scenes,
  title,
  subtitle,
  quote,
  fictionalBadge,
  animate = true,
  className = "",
}: CompositeLifeArtworkProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;
    let frameId = 0;

    Promise.all(scenes.map((s) => loadImg(s.imagePath))).then((imgs) => {
      if (cancelled) return;
      const w = 1280;
      const h = 720;
      canvas.width = w;
      canvas.height = h;

      const particles = Array.from({ length: 36 }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.5 + Math.random() * 2.5,
        vy: -0.22 - Math.random() * 0.3,
        phase: Math.random() * Math.PI * 2,
      }));

      const draw = (t: number) => {
        if (cancelled) return;
        ctx.clearRect(0, 0, w, h);

        const zoom = animate ? 1 + Math.sin(t * 0.00025) * 0.025 : 1;
        ctx.save();
        ctx.translate(w / 2, h / 2);
        ctx.scale(zoom, zoom);
        ctx.translate(-w / 2, -h / 2);

        // Draw 3 blended panoramic panels: left (0..46%), middle (32..70%), right (56..100%)
        const bands = [
          { img: imgs[0], x: 0, bw: w * 0.48 },
          { img: imgs[1], x: w * 0.28, bw: w * 0.44 },
          { img: imgs[2], x: w * 0.54, bw: w * 0.46 },
        ];

        bands.forEach((b, idx) => {
          if (!b.img) return;
          const off = document.createElement("canvas");
          off.width = Math.ceil(b.bw);
          off.height = h;
          const octx = off.getContext("2d");
          if (!octx) return;

          const scale = Math.max(off.width / b.img.width, h / b.img.height);
          const dw = b.img.width * scale;
          const dh = b.img.height * scale;
          octx.drawImage(b.img, (off.width - dw) / 2, (h - dh) / 2, dw, dh);

          // Soft alpha feathering at seam edges
          octx.globalCompositeOperation = "destination-in";
          const mask = octx.createLinearGradient(0, 0, off.width, 0);
          if (idx === 0) {
            mask.addColorStop(0, "rgba(0,0,0,1)");
            mask.addColorStop(0.75, "rgba(0,0,0,1)");
            mask.addColorStop(1, "rgba(0,0,0,0)");
          } else if (idx === 1) {
            mask.addColorStop(0, "rgba(0,0,0,0)");
            mask.addColorStop(0.22, "rgba(0,0,0,1)");
            mask.addColorStop(0.78, "rgba(0,0,0,1)");
            mask.addColorStop(1, "rgba(0,0,0,0)");
          } else {
            mask.addColorStop(0, "rgba(0,0,0,0)");
            mask.addColorStop(0.26, "rgba(0,0,0,1)");
            mask.addColorStop(1, "rgba(0,0,0,1)");
          }
          octx.fillStyle = mask;
          octx.fillRect(0, 0, off.width, h);

          ctx.drawImage(off, b.x, 0);
        });

        ctx.restore();

        // Warm golden vertical stardust seams connecting timelines
        [w * 0.36, w * 0.64].forEach((sx) => {
          const seam = ctx.createLinearGradient(sx - 28, 0, sx + 28, 0);
          seam.addColorStop(0, "rgba(245, 196, 120, 0)");
          seam.addColorStop(0.5, "rgba(245, 196, 120, 0.22)");
          seam.addColorStop(1, "rgba(245, 196, 120, 0)");
          ctx.fillStyle = seam;
          ctx.fillRect(sx - 28, 0, 56, h);
        });

        // Cinematic dark vignette & bottom scrim for crystal-clear typography
        const scrim = ctx.createLinearGradient(0, 0, 0, h);
        scrim.addColorStop(0, "rgba(20, 19, 34, 0.45)");
        scrim.addColorStop(0.45, "rgba(20, 19, 34, 0.22)");
        scrim.addColorStop(1, "rgba(20, 19, 34, 0.94)");
        ctx.fillStyle = scrim;
        ctx.fillRect(0, 0, w, h);

        // Floating golden memory particles
        for (const p of particles) {
          if (animate) {
            p.y += p.vy;
            if (p.y < -10) p.y = h + 10;
          }
          const alpha = 0.25 + 0.45 * Math.sin(t * 0.002 + p.phase);
          ctx.fillStyle = `rgba(245, 196, 120, ${alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }

        if (animate) {
          frameId = requestAnimationFrame(draw);
        }
      };

      draw(0);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frameId);
    };
  }, [animate, scenes]);

  return (
    <div className={`relative overflow-hidden rounded-3xl border shadow-2xl ${className}`} style={{ borderColor: "var(--border)" }}>
      <canvas ref={canvasRef} className="aspect-[16/9] w-full object-cover" />
      <div className="absolute inset-0 flex flex-col justify-between p-6 sm:p-10">
        <div className="flex items-center justify-between text-xs">
          <span className="rounded-full border border-amber-300/50 bg-black/50 px-3.5 py-1 font-semibold text-amber-200 backdrop-blur-md">
            ParallelLife
          </span>
          <span className="rounded-full bg-black/50 px-3 py-1 text-[11px] text-slate-200 backdrop-blur-md">
            {fictionalBadge}
          </span>
        </div>

        <div className="max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-200/90">
            {subtitle}
          </p>
          <h2 className="font-display mt-2 text-3xl font-semibold text-white sm:text-5xl">
            {title}
          </h2>
          <p className="mt-3 max-w-2xl text-sm italic leading-relaxed text-slate-200/95 sm:text-base">
            {quote}
          </p>
        </div>
      </div>
    </div>
  );
}
