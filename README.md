# Kantha

**Kantha** (কাঁথা — a Bengali running-stitch embroidery craft) is an open-source
**thread-simulation engine**. Turn any image into animated, physically-alive
embroidery: thousands of individual thread **legs** that stitch on one at a
time, sway like cloth, and react to your pointer — rendered with instanced
WebGL (Canvas2D fallback).

> **A homage, and honest about it.** Kantha is an independent reimplementation
> inspired by the beautiful stitched design language on
> [epoch.sarvam.ai](https://epoch.sarvam.ai) by the Sarvam / Epoch team. I
> studied their public web page to understand the technique and rebuilt it in
> my own code. This project ships **none of their source code or assets** — the
> shaders are written from scratch, the engine is my own implementation of
> standard techniques (Bézier ribbons, mass-spring cloth, image digitizing),
> and all gallery artwork is generated from **public-domain** botanical plates.
> Full credit and admiration to them; the original is theirs.

## What's here

```
studio/                    Next.js 16 + React 19 + shadcn/ui app
  src/lib/stitch/          the engine (framework-agnostic TypeScript)
  src/components/stitch/   React bindings (<StitchSurface/>, satin, controls)
  src/app/                 landing · /gallery · /playground · /canvas · /game
  public/botanicals/       public-domain source plates (+ CREDITS)
```

The engine in `src/lib/stitch/` has **no React or DOM-framework dependency**
(only the browser Canvas/WebGL APIs) and can be lifted into any project.

## Quick start

```bash
cd studio
npm install
npm run dev     # http://localhost:3000
npm test        # 26 engine tests (vitest)
npm run build   # production build
```

## The model in 60 seconds

- **Cell** — a square on a `cols × rows` grid.
- **Unit** — a stitch glyph filling a cell (`cross`, `satin`, `weave3`, `tweed`,
  `heartFill`, …). Each unit is a list of **legs** in normalized `[0..1]` space.
- **Leg** — one straight thread segment. The atomic unit of everything: it
  animates on, bends under physics, and is drawn as a tapered, sheened ribbon
  along a quadratic Bézier.
- **Material** — `cotton`/`silk`/`metallic`/… tunes the shader (sheen, ply
  twist, edge, tint).

Two artwork formats, one engine:

| Format | From | Payload |
|---|---|---|
| Image / grid | raster image → digitizer | `units[]` `{r,c,unit,color}` + `recipe` |
| Satin | SVG → thread runs | `threads[]` `{ax,ay,bx,by,color}` |

## Library API

```ts
import {
  StitchEngine, renderWebGL, renderCanvas,
  sampleImageGrid, gridToUnits, recipeToStitchOptions, buildImageStitchConfig,
  UNITS, THREADS,
} from "@/lib/stitch";

// 1) Digitize an image into stitch units
const { cols, rows } = gridDimsFor(img.width, img.height, 48);
const grid  = sampleImageGrid(img, cols, rows, { mode: "lum", needEdges: false });
const opts  = recipeToStitchOptions({ unitSource: "bands", colorMode: "sampled" });
const units = gridToUnits(grid, opts);

// 2) Drive the engine
const eng = new StitchEngine(cols, rows, 12);
eng.loadPlaced(units);          // build legs + schedule the stitch-on
function frame(t: number) {
  eng.tick(t);                  // advance animation + physics
  renderWebGL(ctx2d, eng, w, h);// or renderCanvas(ctx2d, eng)
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
```

Or just drop the React component:

```tsx
<StitchSurface image={config} physics="cloth" sound loop interactive />
```

### Digitizer knobs (`recipe`)

- `unitSource`: `bands` · `random` · `gradient` · `hue` · `posterize` · `edgeFill` · `bandPools`
- `colorMode`: `sampled` · `mono` · `palette` · `byUnit` · `paletteImage`
- `threshold`, `invert`, `dither`, `contrastStretch`, `unitLight/Mid/Dark`, `unitSeed`

### Motion / physics

- `motion.mode`: `together` · `coordinated` · `wave` · `uncoordinated` (+ `order`/`waveDir`)
- `physics.mode`: `cloth` · `jelly` · `wind` · `gravity` · `magnet` · `ripple`

## Credits & license

- **Inspiration:** the Sarvam / Epoch team, whose stitched design language on
  [epoch.sarvam.ai](https://epoch.sarvam.ai) sparked this whole thing. Kantha is
  a homage and an independent reimplementation — it contains none of their code
  or assets.
- **Gallery artwork:** public-domain botanical plates (Köhler's
  *Medizinal-Pflanzen*, 1887; Blanco's *Flora de Filipinas*), re-stitched by our
  own generator. See `studio/public/botanicals/CREDITS.md`.
- **License:** the engine and app are MIT (see `LICENSE`). MIT covers our own
  code and the public-domain source plates only.

Kantha's name honours *kantha*, the Bengali running-stitch craft.
