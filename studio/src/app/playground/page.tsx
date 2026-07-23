"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { StitchLogo } from "@/components/site/stitch-logo";
import { StitchSurface } from "@/components/stitch/stitch-surface";
import { SliderRow, SelectRow, SwitchRow, ColorRow } from "@/components/stitch/controls";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  ALL_UNIT_KEYS,
  THREADS,
  sampleImageGrid,
  gridToUnits,
  recipeToStitchOptions,
  buildImageStitchConfig,
  gridDimsFor,
  getAudio,
  extractPalette,
  type ImageStitchConfig,
  type UnitSource,
  type ColorMode,
  type MotionMode,
  type PhysicsMode,
} from "@/lib/stitch";

const PALETTE = [
  "#141414", "#C20D26", "#2859C0", "#268717", "#F16A03",
  "#E82D82", "#FFB73A", "#823775", "#faf8f5",
];
const UNIT_OPTS = ALL_UNIT_KEYS.map((k) => ({ value: k, label: k }));
const UNIT_SOURCES: UnitSource[] = ["bands", "random", "gradient", "hue", "posterize", "edgeFill"];
const COLOR_MODES: ColorMode[] = ["sampled", "mono", "palette", "byUnit"];
const MOTION_MODES: MotionMode[] = ["coordinated", "together", "wave", "uncoordinated"];
const PHYSICS_MODES: PhysicsMode[] = ["cloth", "jelly", "wind", "gravity", "magnet", "ripple"];
const MATERIALS = Object.keys(THREADS).map((k) => ({ value: k, label: THREADS[k].name }));

const SAMPLES: { emoji: string; name: string }[] = [
  { emoji: "🦋", name: "butterfly" },
  { emoji: "🌸", name: "blossom" },
  { emoji: "☕", name: "coffee" },
  { emoji: "🌳", name: "tree" },
  { emoji: "🍄", name: "mushroom" },
  { emoji: "🐙", name: "octopus" },
];

function emojiCanvas(emoji: string, size = 220): HTMLCanvasElement {
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const ctx = cv.getContext("2d")!;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);
  ctx.font = `${Math.round(size * 0.78)}px "Segoe UI Emoji", "Apple Color Emoji", serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(emoji, size / 2, size * 0.54);
  return cv;
}

interface Recipe {
  resolution: number;
  detail: number;
  mode: "lum" | "alpha";
  contrastStretch: boolean;
  invert: boolean;
  dither: boolean;
  threshold: number;
  unitSource: UnitSource;
  unitLight: string;
  unitMid: string;
  unitDark: string;
  randomUnits: string[];
  colorMode: ColorMode;
  monoColor: string;
  unitSeed: number;
  posterizeLevels: number;
}

const DEFAULT_RECIPE: Recipe = {
  resolution: 46,
  detail: 3,
  mode: "lum",
  contrastStretch: false,
  invert: false,
  dither: false,
  threshold: 0.12,
  unitSource: "bands",
  unitLight: "satin",
  unitMid: "cross",
  unitDark: "tweed",
  randomUnits: ["cross", "plus", "slash", "tweed", "weave3"],
  colorMode: "sampled",
  monoColor: "#141414",
  unitSeed: 11,
  posterizeLevels: 3,
};

export default function PlaygroundPage() {
  const [recipe, setRecipe] = useState<Recipe>(DEFAULT_RECIPE);
  const [material, setMaterial] = useState("cotton");
  const [width, setWidth] = useState(1);
  const [sheen, setSheen] = useState(true);
  const [shadow, setShadow] = useState(true);
  const [inset, setInset] = useState(0.06);
  const [motion, setMotion] = useState<MotionMode>("coordinated");
  const [stagger, setStagger] = useState(90);
  const [speed, setSpeed] = useState(520);
  const [loop, setLoop] = useState(false);
  const [sound, setSound] = useState(false);
  const [physics, setPhysics] = useState<PhysicsMode>("cloth");
  const [removeBg, setRemoveBg] = useState(false);
  const [bgTolerance, setBgTolerance] = useState(0.14);
  const [paletteSize, setPaletteSize] = useState(8);
  const [config, setConfig] = useState<ImageStitchConfig | null>(null);
  const [count, setCount] = useState(0);
  const [srcName, setSrcName] = useState("butterfly");
  const srcRef = useRef<CanvasImageSource | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const set = <K extends keyof Recipe>(k: K, v: Recipe[K]) =>
    setRecipe((r) => ({ ...r, [k]: v }));

  const regenerate = useCallback(() => {
    const src = srcRef.current;
    if (!src) return;
    const iw = (src as HTMLCanvasElement).width || (src as HTMLImageElement).naturalWidth || 220;
    const ih = (src as HTMLCanvasElement).height || (src as HTMLImageElement).naturalHeight || 220;
    const { cols, rows } = gridDimsFor(iw, ih, recipe.resolution);
    const grid = sampleImageGrid(src, cols, rows, {
      mode: recipe.mode,
      detail: recipe.detail,
      contrastStretch: recipe.contrastStretch,
      needAngles: recipe.unitSource === "gradient",
      needEdges: recipe.unitSource === "edgeFill",
      needHue: recipe.unitSource === "hue",
    });
    // Palette mode: derive a cohesive thread palette from the image itself.
    const palette =
      recipe.colorMode === "palette" ? extractPalette(src, paletteSize) : PALETTE;
    const opts = recipeToStitchOptions(
      { ...recipe, removeBg, bgTolerance },
      recipe.monoColor,
      palette,
    );
    const units = gridToUnits(grid, opts);
    const cfg = buildImageStitchConfig({
      name: srcName,
      cols,
      rows,
      cell: 12,
      insetPct: inset,
      style: { color: recipe.monoColor, width, sheen, shadow, holes: false },
      anim: {
        mode: motion,
        legDur: Math.round(speed / 2),
        stagger,
        order: "ltr",
        waveDir: "right",
      },
      units,
      recipe: {
        mode: "fill",
        threshold: recipe.threshold,
        invert: recipe.invert,
        colorMode: recipe.colorMode,
        detail: recipe.detail,
        resolution: recipe.resolution,
        unitSource: recipe.unitSource,
        unitLight: recipe.unitLight,
        unitMid: recipe.unitMid,
        unitDark: recipe.unitDark,
        randomUnits: recipe.randomUnits,
        unitSeed: recipe.unitSeed,
        unitColors: {},
      },
    });
    setCount(units.length);
    setConfig(cfg);
  }, [recipe, inset, width, sheen, shadow, motion, stagger, speed, srcName, removeBg, bgTolerance, paletteSize]);

  // Debounced regenerate on any change.
  useEffect(() => {
    const t = setTimeout(regenerate, 100);
    return () => clearTimeout(t);
  }, [regenerate]);

  // Default sample on mount.
  useEffect(() => {
    srcRef.current = emojiCanvas("🦋");
    setSrcName("butterfly");
    regenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadSample = (emoji: string, name: string) => {
    srcRef.current = emojiCanvas(emoji);
    setSrcName(name);
    setTimeout(regenerate, 0);
  };

  // Photo-friendly defaults. Key ideas for legibility:
  //  - a CONSTANT fill unit (light=mid=dark) so color carries the image
  //    instead of the stitch glyph changing with brightness (visual noise);
  //  - sampled true color at higher resolution;
  //  - flood-fill background removal (keeps light subjects), low threshold.
  const autoTune = useCallback(() => {
    setRecipe((r) => ({
      ...r,
      mode: "lum",
      contrastStretch: true,
      resolution: Math.max(r.resolution, 64),
      threshold: 0.04,
      invert: false,
      unitSource: "bands",
      unitLight: "cross",
      unitMid: "cross",
      unitDark: "cross",
      colorMode: "sampled",
    }));
    setRemoveBg(true);
    setBgTolerance(0.1);
  }, []);

  const loadFile = (file: File) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      srcRef.current = img;
      setSrcName(file.name.replace(/\.[^.]+$/, ""));
      URL.revokeObjectURL(url);
      // Real photos need beautification; apply it automatically on upload.
      autoTune();
      setTimeout(regenerate, 0);
    };
    img.src = url;
  };

  const exportJSON = () => {
    if (!config) return;
    const blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${srcName || "artwork"}.stitch.json`;
    a.click();
  };

  return (
    <main className="flex min-h-svh flex-col">
      <header className="flex items-center justify-between border-b px-6 py-3">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <StitchLogo size={26} />
            <span className="font-display font-semibold">Kantha</span>
          </Link>
          <span className="text-muted-foreground">/</span>
          <h1 className="text-lg font-semibold">Playground</h1>
          <span className="text-xs text-muted-foreground">{count} stitches</span>
        </div>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={autoTune}>
            ✨ Auto-tune
          </Button>
          <Button size="sm" variant="outline" onClick={() => regenerate()}>
            Re-stitch
          </Button>
          <Button size="sm" variant="outline" onClick={exportJSON}>
            Export JSON
          </Button>
          <Button size="sm" onClick={() => fileRef.current?.click()}>
            Upload image
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              if (e.target.files?.[0]) loadFile(e.target.files[0]);
              e.target.value = ""; // allow re-selecting the same file
            }}
          />
        </div>
      </header>

      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[380px_1fr]">
        {/* Controls */}
        <ScrollArea className="border-r lg:h-[calc(100svh-57px)]">
          <div className="space-y-4 p-4">
            <div className="flex flex-wrap gap-2">
              {SAMPLES.map((s) => (
                <button
                  key={s.name}
                  onClick={() => loadSample(s.emoji, s.name)}
                  className="flex h-10 w-10 items-center justify-center rounded-md border text-xl hover:bg-muted"
                  title={s.name}
                >
                  {s.emoji}
                </button>
              ))}
            </div>

            <Tabs defaultValue="source">
              <TabsList className="w-full">
                <TabsTrigger value="source" className="flex-1">Source</TabsTrigger>
                <TabsTrigger value="stitch" className="flex-1">Stitch</TabsTrigger>
                <TabsTrigger value="thread" className="flex-1">Thread</TabsTrigger>
                <TabsTrigger value="motion" className="flex-1">Motion</TabsTrigger>
              </TabsList>

              <TabsContent value="source" className="mt-3 space-y-3">
                <SliderRow label="Resolution" value={recipe.resolution} min={12} max={96} onChange={(v) => set("resolution", v)} />
                <SliderRow label="Threshold" value={recipe.threshold} min={0} max={0.9} step={0.01} onChange={(v) => set("threshold", v)} fmt={(v) => v.toFixed(2)} />
                <SelectRow label="Read mode" value={recipe.mode} options={["lum", "alpha"] as const} onChange={(v) => set("mode", v)} />
                <SwitchRow label="Contrast" checked={recipe.contrastStretch} onChange={(v) => set("contrastStretch", v)} />
                <SwitchRow label="Invert" checked={recipe.invert} onChange={(v) => set("invert", v)} />
                <SwitchRow label="Dither" checked={recipe.dither} onChange={(v) => set("dither", v)} />
                <Separator />
                <SwitchRow label="Remove bg" checked={removeBg} onChange={setRemoveBg} />
                {removeBg && (
                  <SliderRow label="BG range" value={bgTolerance} min={0.02} max={0.5} step={0.01} onChange={setBgTolerance} fmt={(v) => v.toFixed(2)} />
                )}
              </TabsContent>

              <TabsContent value="stitch" className="mt-3 space-y-3">
                <SelectRow label="Unit source" value={recipe.unitSource} options={UNIT_SOURCES} onChange={(v) => set("unitSource", v)} />
                <SelectRow label="Light" value={recipe.unitLight} options={UNIT_OPTS} onChange={(v) => set("unitLight", v)} />
                <SelectRow label="Mid" value={recipe.unitMid} options={UNIT_OPTS} onChange={(v) => set("unitMid", v)} />
                <SelectRow label="Dark" value={recipe.unitDark} options={UNIT_OPTS} onChange={(v) => set("unitDark", v)} />
                {recipe.unitSource === "posterize" && (
                  <SliderRow label="Levels" value={recipe.posterizeLevels} min={2} max={6} onChange={(v) => set("posterizeLevels", v)} />
                )}
                {recipe.unitSource === "random" && (
                  <SliderRow label="Seed" value={recipe.unitSeed} min={0} max={99} onChange={(v) => set("unitSeed", v)} />
                )}
                <Separator />
                <SelectRow label="Color mode" value={recipe.colorMode} options={COLOR_MODES} onChange={(v) => set("colorMode", v)} />
                {recipe.colorMode === "palette" && (
                  <SliderRow label="Colors" value={paletteSize} min={2} max={16} onChange={setPaletteSize} />
                )}
                {(recipe.colorMode === "mono" || recipe.colorMode === "byUnit") && (
                  <ColorRow label="Color" value={recipe.monoColor} onChange={(v) => set("monoColor", v)} />
                )}
              </TabsContent>

              <TabsContent value="thread" className="mt-3 space-y-3">
                <SelectRow label="Material" value={material} options={MATERIALS} onChange={setMaterial} />
                <SliderRow label="Width" value={width} min={0.4} max={2.5} step={0.05} onChange={setWidth} fmt={(v) => v.toFixed(2)} />
                <SliderRow label="Inset" value={inset} min={0} max={0.3} step={0.01} onChange={setInset} fmt={(v) => v.toFixed(2)} />
                <SwitchRow label="Sheen" checked={sheen} onChange={setSheen} />
                <SwitchRow label="Shadow" checked={shadow} onChange={setShadow} />
              </TabsContent>

              <TabsContent value="motion" className="mt-3 space-y-3">
                <SelectRow label="Motion" value={motion} options={MOTION_MODES} onChange={setMotion} />
                <SliderRow label="Stagger" value={stagger} min={0} max={300} onChange={setStagger} />
                <SliderRow label="Speed" value={speed} min={80} max={1200} onChange={setSpeed} />
                <SwitchRow label="Loop" checked={loop} onChange={setLoop} />
                <SwitchRow
                  label="Sound"
                  checked={sound}
                  onChange={(v) => {
                    if (v) getAudio().resume();
                    setSound(v);
                  }}
                />
                <Separator />
                <SelectRow label="Physics" value={physics} options={PHYSICS_MODES} onChange={setPhysics} />
              </TabsContent>
            </Tabs>
          </div>
        </ScrollArea>

        {/* Preview */}
        <div
          className="flex items-center justify-center bg-[#faf8f5] p-8"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const f = e.dataTransfer.files?.[0];
            if (f) loadFile(f);
          }}
        >
          {config ? (
            <Card className="w-full max-w-2xl overflow-hidden p-0">
              <CardContent className="p-4">
                <StitchSurface
                  image={config}
                  material={material}
                  widthScale={width}
                  physics={physics}
                  loop={loop}
                  sound={sound}
                  haptics
                  interactive
                  background="#faf8f5"
                />
              </CardContent>
            </Card>
          ) : (
            <p className="text-muted-foreground">Pick a sample or drop an image…</p>
          )}
        </div>
      </div>
    </main>
  );
}
