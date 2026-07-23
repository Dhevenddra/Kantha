"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { StitchLogo } from "@/components/site/stitch-logo";
import { StitchSurface } from "@/components/stitch/stitch-surface";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  sampleImageGrid,
  gridToUnits,
  recipeToStitchOptions,
  buildImageStitchConfig,
  gridDimsFor,
  type ImageStitchConfig,
  type PhysicsMode,
  type StitchEngine,
} from "@/lib/stitch";

// A single full-frame artwork rendered as a dense satin tapestry — the stress
// test. Creation of Adam is public domain (Michelangelo, 1512).
const ARTWORK = { name: "The Creation of Adam", src: "/samples/creation-of-adam.jpg" };
const UNITS = ["satin", "weave5", "cross", "tweed", "crossH"];

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export default function CanvasPage() {
  const [resolution, setResolution] = useState(84);
  const [unit, setUnit] = useState("satin");
  // Physics over 100k+ legs is heavy; off by default so it stitches on then
  // settles (render loop stops). Toggle on for interactive cloth.
  const [physicsOn, setPhysicsOn] = useState(false);
  const [config, setConfig] = useState<ImageStitchConfig | null>(null);
  const [count, setCount] = useState(0);
  const [legs, setLegs] = useState(0);
  const [busy, setBusy] = useState(false);
  const imgRef = useRef<HTMLImageElement | null>(null);

  const generate = useCallback(async () => {
    setBusy(true);
    try {
      let img = imgRef.current;
      if (!img) {
        img = await loadImage(ARTWORK.src);
        imgRef.current = img;
      }
      const { cols, rows } = gridDimsFor(img.naturalWidth, img.naturalHeight, resolution);
      const grid = sampleImageGrid(img, cols, rows, { mode: "lum" });
      const opts = recipeToStitchOptions({
        threshold: 0.008, // fill nearly everything — it's a full tapestry
        unitSource: "bands",
        unitLight: unit,
        unitMid: unit,
        unitDark: unit,
        colorMode: "sampled",
      });
      const units = gridToUnits(grid, opts);
      const cell = Math.max(6, Math.round(1400 / cols));
      const cfg = buildImageStitchConfig({
        name: ARTWORK.name,
        cols,
        rows,
        cell,
        insetPct: 0.02,
        style: { color: "#141414", width: 1, sheen: true, shadow: true, holes: false },
        anim: { mode: "wave", legDur: 220, stagger: 26, order: "ltr", waveDir: "diag" },
        units,
      });
      setCount(units.length);
      setConfig(cfg);
    } finally {
      setBusy(false);
    }
  }, [resolution, unit]);

  useEffect(() => {
    const t = setTimeout(generate, 60);
    return () => clearTimeout(t);
  }, [generate]);

  const handleEngine = useCallback((e: StitchEngine) => setLegs(e.legs.length), []);

  return (
    <main className="flex min-h-svh flex-col">
      <header className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-b px-6 py-3">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <StitchLogo size={26} />
            <span className="font-display font-semibold">Kantha</span>
          </Link>
          <span className="text-muted-foreground">/</span>
          <h1 className="text-lg font-semibold">Canvas</h1>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            {busy
              ? "generating…"
              : `${count.toLocaleString()} stitches · ${legs.toLocaleString()} legs`}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
          <div className="flex items-center gap-2">
            <Label className="text-xs text-muted-foreground">Resolution</Label>
            <Slider
              value={[resolution]}
              min={48}
              max={180}
              onValueChange={(v) => setResolution(Array.isArray(v) ? v[0] : (v as number))}
              className="w-40"
            />
            <span className="w-8 text-right text-xs tabular-nums text-muted-foreground">
              {resolution}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Label className="text-xs text-muted-foreground">Unit</Label>
            <Select value={unit} onValueChange={(v) => v && setUnit(v)}>
              <SelectTrigger className="h-8 w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {UNITS.map((u) => (
                  <SelectItem key={u} value={u}>
                    {u}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-2">
            <Label className="text-xs text-muted-foreground">Physics</Label>
            <Switch checked={physicsOn} onCheckedChange={setPhysicsOn} />
          </div>

          <Button size="sm" variant="outline" onClick={generate}>
            Re-stitch
          </Button>
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center overflow-auto bg-[#efeae3] p-6">
        {config ? (
          <StitchSurface
            key={`${resolution}-${unit}`}
            image={config}
            material="silk"
            physics={"cloth" as PhysicsMode}
            interactive={physicsOn}
            background="#efeae3"
            fit="contain"
            className="max-h-[calc(100svh-120px)] shadow-lg"
            onEngine={handleEngine}
          />
        ) : (
          <p className="text-muted-foreground">Loading artwork…</p>
        )}
      </div>
    </main>
  );
}
