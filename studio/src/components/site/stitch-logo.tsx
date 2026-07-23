"use client";

import { StitchSurface } from "@/components/stitch/stitch-surface";
import type { ImageStitchConfig } from "@/lib/stitch";
import { BRAND } from "@/lib/brand";

// A small lotus bloom rendered with our own stitch technique: a magenta
// sunburst (radial petals) with a gold center dot.
const LOGO_CONFIG: ImageStitchConfig = {
  version: 1,
  name: "lotus",
  cols: 1,
  rows: 1,
  cell: 40,
  insetPct: 0.04,
  style: { color: BRAND.accent, width: 1.4, sheen: true, shadow: false, holes: false },
  anim: { mode: "together", legDur: 160, stagger: 0, order: "ltr", waveDir: "right" },
  units: [
    { r: 0, c: 0, unit: "sunburst", color: BRAND.accent },
    { r: 0, c: 0, unit: "dot", color: "#FFB73A" },
  ],
};

export function StitchLogo({ size = 34 }: { size?: number }) {
  return (
    <span style={{ width: size, height: size }} className="inline-block shrink-0">
      <StitchSurface
        image={LOGO_CONFIG}
        animate={false}
        interactive={false}
        fit="contain"
      />
    </span>
  );
}
