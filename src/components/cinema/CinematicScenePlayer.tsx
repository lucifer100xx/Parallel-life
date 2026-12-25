"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX, Sparkles, FastForward } from "lucide-react";
import {
  CURATED_SCENE_LIBRARY,
  type CameraMotion,
  type ParticlePreset,
  type SceneAssetDefinition,
} from "@/domain/scenes/catalog";
import { ambientAudio } from "@/lib/ambient-audio";

interface CinematicScenePlayerProps {
  scene: SceneAssetDefinition;
  alt: string;
  ageLabel?: string;
  locationLabel?: string;
  progressText?: string;
  transitionBanner?: string | null;
  onSkipTransition?: () => void;
  characterOverlay?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  minHeightClass?: string;
}

export function CinematicScenePlayer({
  scene,
  alt,
  ageLabel,
  locationLabel,
  progressText,
  transitionBanner,
  onSkipTransition,
  characterOverlay,
  children,
  className = "",
  minHeightClass = "min-h-[380px] sm:min-h-[460px]",
}: CinematicScenePlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [volume, setVolume] = useState(0.25);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
      if (mq.matches) setReducedMotion(true);
    }
  }, []);

  useEffect(() => {
    ambientAudio.playPreset(scene.ambientPreset);
  }, [scene.ambientPreset]);

  useEffect(() => {
    return () => {
      ambientAudio.setEnabled(false);
    };
  }, []);

  // Lightweight HTML5 Canvas atmospheric particle engine (rain, dust, clouds, leaves, fireflies, fog)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = 0;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(320, Math.floor(rect.width));
      canvas.height = Math.max(200, Math.floor(rect.height));
    };
    resize();
    window.addEventListener("resize", resize);

    const isMobile = typeof window !== "undefined" && window.innerWidth < 768;
    const preset: ParticlePreset = scene.particlePreset;
    const count =
      reducedMotion || paused
        ? 0
        : preset === "rain"
        ? isMobile
          ? 40
          : 85
        : preset === "clouds_sky" || preset === "fog_morning"
        ? isMobile
          ? 6
          : 12
        : isMobile
        ? 18
        : 34;

    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r:
        preset === "clouds_sky" || preset === "fog_morning"
          ? 45 + Math.random() * 85
          : preset === "rain"
          ? 1.1
          : 1.5 + Math.random() * 2.8,
      vx:
        preset === "rain"
          ? -1.2
          : preset === "clouds_sky" || preset === "fog_morning"
          ? 0.25 + Math.random() * 0.35
          : preset === "leaves_breeze"
          ? 0.45 + Math.random() * 0.55
          : (Math.random() - 0.5) * 0.3,
      vy:
        preset === "rain"
          ? 7 + Math.random() * 4.5
          : preset === "leaves_breeze"
          ? 0.35 + Math.random() * 0.5
          : preset === "clouds_sky" || preset === "fog_morning"
          ? 0
          : -0.25 - Math.random() * 0.35,
      alpha: 0.18 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    }));

    const renderFrame = (time: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (paused || reducedMotion) return;

      // Subtle warm sunbeam shimmer for dust_sunlight
      if (preset === "dust_sunlight") {
        const beamGrad = ctx.createLinearGradient(0, 0, canvas.width * 0.55, canvas.height * 0.8);
        beamGrad.addColorStop(0, "rgba(245, 196, 120, 0.14)");
        beamGrad.addColorStop(1, "rgba(245, 196, 120, 0)");
        ctx.fillStyle = beamGrad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x > canvas.width + 100) p.x = -100;
        if (p.x < -100) p.x = canvas.width + 100;
        if (p.y > canvas.height + 40) p.y = -30;
        if (p.y < -40) p.y = canvas.height + 30;

        if (preset === "rain") {
          ctx.strokeStyle = `rgba(198, 220, 255, ${p.alpha * 0.65})`;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 2.5, p.y + 14);
          ctx.stroke();
        } else if (preset === "clouds_sky" || preset === "fog_morning") {
          const grad = ctx.createRadialGradient(p.x, p.y, 4, p.x, p.y, p.r);
          const color = preset === "fog_morning" ? "245, 238, 224" : "180, 175, 230";
          grad.addColorStop(0, `rgba(${color}, 0.11)`);
          grad.addColorStop(1, `rgba(${color}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        } else if (preset === "leaves_breeze") {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(Math.sin(time * 0.001 + p.phase) * 0.8);
          ctx.fillStyle = `rgba(225, 122, 82, ${p.alpha * 0.8})`;
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 2.2, p.r * 0.9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          // dust_sunlight or city_fireflies
          const twinkle = 0.55 + 0.45 * Math.sin(time * 0.002 + p.phase);
          ctx.fillStyle =
            preset === "city_fireflies"
              ? `rgba(167, 139, 250, ${p.alpha * twinkle})`
              : `rgba(245, 196, 120, ${p.alpha * twinkle})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animId = requestAnimationFrame(renderFrame);
    };

    if (!paused && !reducedMotion) {
      animId = requestAnimationFrame(renderFrame);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, [paused, reducedMotion, scene.particlePreset]);

  const handleToggleAudio = () => {
    const next = !audioOn;
    setAudioOn(next);
    ambientAudio.setEnabled(next, scene.ambientPreset);
  };

  const motionClassMap: Record<CameraMotion, string> = {
    zoom_in: "cinema-zoom-in",
    pan_right: "cinema-pan-right",
    pan_left: "cinema-pan-left",
    drift: "cinema-drift",
  };

  const activeMotionClass =
    paused || reducedMotion ? "" : motionClassMap[scene.cameraMotion] || "cinema-zoom-in";

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border shadow-2xl ${minHeightClass} ${className}`}
      style={{ borderColor: "var(--border)" }}
      onMouseMove={(e) => {
        if (paused || reducedMotion) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        setParallax({ x: nx * -10, y: ny * -8 });
      }}
      onMouseLeave={() => setParallax({ x: 0, y: 0 })}
    >
      {/* Background Animated Scene Image with Parallax & Ken Burns */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{
          transform: reducedMotion
            ? "none"
            : `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
          transition: "transform 450ms ease-out",
        }}
      >
        <img
          src={scene.imagePath || CURATED_SCENE_LIBRARY["hero-crossroads"].imagePath}
          alt={alt}
          className={`anime-art-grade h-full w-full object-cover object-center ${activeMotionClass}`}
        />
      </div>

      {/* Atmospheric Lighting Scrim */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: scene.lightingGradient }}
      />

      {/* Lightweight Canvas Particle Layer */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Subtle Optional Anime Character Overlay */}
      {characterOverlay && (
        <div className="pointer-events-none absolute bottom-0 right-4 z-10 hidden opacity-95 drop-shadow-[0_10px_28px_rgba(16,17,29,0.75)] sm:block md:right-8">
          {characterOverlay}
        </div>
      )}

      {/* Top Metadata & Minimal Cinema Controls */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 p-4 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {ageLabel && (
            <span className="rounded-full border border-amber-300/40 bg-black/55 px-3 py-1 font-semibold text-amber-200 backdrop-blur-md">
              {ageLabel}
            </span>
          )}
          {locationLabel && (
            <span className="rounded-full bg-black/45 px-3 py-1 text-slate-100 backdrop-blur-md">
              {locationLabel}
            </span>
          )}
          {progressText && (
            <span className="rounded-full bg-violet-950/65 px-3 py-1 text-violet-200 backdrop-blur-md">
              {progressText}
            </span>
          )}
        </div>

        {/* Scene Player Controls */}
        <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-2 py-1 text-white backdrop-blur-md">
          <button
            type="button"
            onClick={() => setPaused((p) => !p)}
            className="inline-flex h-7 w-7 items-center justify-center rounded-full hover:bg-white/15"
            title={paused ? "Resume scene animation" : "Pause scene animation"}
            aria-label={paused ? "Resume animation" : "Pause animation"}
          >
            {paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={() => setReducedMotion((r) => !r)}
            className={`inline-flex h-7 items-center gap-1 rounded-full px-2 text-[10px] font-medium ${
              reducedMotion ? "bg-amber-400/25 text-amber-200" : "hover:bg-white/15"
            }`}
            title="Toggle reduced motion"
          >
            <Sparkles className="h-3 w-3" />
            <span className="hidden sm:inline">{reducedMotion ? "Still" : "Motion"}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleAudio}
            className={`inline-flex h-7 w-7 items-center justify-center rounded-full ${
              audioOn ? "bg-teal-400/25 text-teal-200" : "hover:bg-white/15"
            }`}
            title={audioOn ? "Mute ambient soundscape" : "Enable optional ambient soundscape"}
            aria-label={audioOn ? "Mute audio" : "Unmute audio"}
          >
            {audioOn ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5" />}
          </button>

          {audioOn && (
            <input
              type="range"
              min={0.05}
              max={0.6}
              step={0.05}
              value={volume}
              onChange={(e) => {
                const v = Number(e.target.value);
                setVolume(v);
                ambientAudio.setVolume(v);
              }}
              className="hidden w-14 accent-amber-300 sm:block"
              aria-label="Ambient sound volume"
            />
          )}
        </div>
      </div>

      {/* Optional Cinematic Time Transition Overlay ("Five years later...") */}
      {transitionBanner && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0d0c18]/90 px-6 text-center backdrop-blur-md">
          <p className="font-display text-3xl italic text-amber-200 sm:text-5xl">
            {transitionBanner}
          </p>
          {onSkipTransition && (
            <button
              type="button"
              onClick={onSkipTransition}
              className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-1.5 text-xs text-slate-200 hover:bg-white/10"
            >
              <FastForward className="h-3.5 w-3.5" />
              <span>Skip Transition</span>
            </button>
          )}
        </div>
      )}

      {/* Scene Overlay Slot (Title, Story Narration, etc.) */}
      <div className="relative z-20 flex flex-col justify-end p-5 pt-24 sm:p-8 sm:pt-36">
        {children}
      </div>
    </div>
  );
}

export { CinematicScenePlayer as AnimeScenePlayer };
