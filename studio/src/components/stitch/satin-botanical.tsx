"use client";

import { useEffect, useState } from "react";
import { StitchSurface } from "./stitch-surface";
import { rasterToSatin, type SatinStitchConfig } from "@/lib/stitch";

export interface SatinBotanicalProps {
  src: string;
  name: string;
  angleDeg?: number;
  pitch?: number;
  size?: number;
  fit?: "fill" | "contain";
  className?: string;
  onReady?: (threads: number) => void;
}

/** Loads a public-domain botanical image and satinizes it client-side. */
export function SatinBotanical({
  src,
  name,
  angleDeg = 60,
  pitch = 2,
  size = 240,
  fit = "contain",
  className,
  onReady,
}: SatinBotanicalProps) {
  const [config, setConfig] = useState<SatinStitchConfig | null>(null);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      if (cancelled) return;
      const cfg = rasterToSatin(img, { name, angleDeg, pitch, size });
      setConfig(cfg);
      onReady?.(cfg.threads.length);
    };
    img.src = src;
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, name, angleDeg, pitch, size]);

  if (!config) return null;
  return <StitchSurface satin={config} fit={fit} loop={false} className={className} />;
}
