import { describe, it, expect } from "vitest";
import {
  gridToUnits,
  recipeToStitchOptions,
  estimateBackground,
  type SampledGrid,
} from "./digitizer";

// Build a grid by hand so we can test gridToUnits without a canvas.
function makeGrid(values: number[][], colors?: string[][]): SampledGrid {
  const rows = values.length;
  const cols = values[0].length;
  const flat = new Float32Array(cols * rows);
  const cols2: string[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      flat[r * cols + c] = values[r][c];
      cols2.push(colors?.[r]?.[c] ?? "#808080");
    }
  return { cols, rows, values: flat, colors: cols2 };
}

describe("gridToUnits", () => {
  it("skips cells below threshold", () => {
    const grid = makeGrid([
      [0, 0],
      [0, 1],
    ]);
    const opts = recipeToStitchOptions({ threshold: 0.5, unitSource: "bands", colorMode: "mono" });
    const units = gridToUnits(grid, opts);
    expect(units).toHaveLength(1);
    expect(units[0]).toMatchObject({ r: 1, c: 1 });
  });

  it("maps luminance bands to light/mid/dark units", () => {
    // threshold 0 so band = value; 0.2->light, 0.5->mid, 0.9->dark
    const grid = makeGrid([[0.2, 0.5, 0.9]]);
    const opts = recipeToStitchOptions({
      threshold: 0.0001,
      unitSource: "bands",
      colorMode: "mono",
      unitLight: "slash",
      unitMid: "cross",
      unitDark: "tweed",
    });
    const units = gridToUnits(grid, opts);
    expect(units.map((u) => u.unit)).toEqual(["slash", "cross", "tweed"]);
  });

  it("mono color mode uses monoColor", () => {
    const grid = makeGrid([[1]]);
    const opts = recipeToStitchOptions(
      { threshold: 0.0001, unitSource: "bands", colorMode: "mono" },
      "#123456",
    );
    expect(gridToUnits(grid, opts)[0].color).toBe("#123456");
  });

  it("sampled color mode uses the cell's color", () => {
    const grid = makeGrid([[1]], [["# abccde".replace(" ", "")]]);
    const opts = recipeToStitchOptions({ threshold: 0.0001, unitSource: "bands", colorMode: "sampled" });
    expect(gridToUnits(grid, opts)[0].color).toBe("#abccde");
  });

  it("palette color mode snaps to nearest palette color", () => {
    const grid = makeGrid([[1]], [["#fe0000"]]);
    const opts = recipeToStitchOptions(
      { threshold: 0.0001, unitSource: "bands", colorMode: "palette" },
      "#000000",
      ["#00ff00", "#ff0000", "#0000ff"],
    );
    expect(gridToUnits(grid, opts)[0].color).toBe("#ff0000");
  });

  it("random source is deterministic for a seed", () => {
    const grid = makeGrid([[1, 1, 1, 1]]);
    const opts = recipeToStitchOptions({
      threshold: 0.0001,
      unitSource: "random",
      colorMode: "mono",
      randomUnits: ["cross", "slash", "plus", "tweed"],
      unitSeed: 42,
    });
    const a = gridToUnits(grid, opts).map((u) => u.unit);
    const b = gridToUnits(grid, opts).map((u) => u.unit);
    expect(a).toEqual(b);
  });

  it("background removal skips cells matching the corner color", () => {
    // A white border around a dark 1-cell subject in the middle.
    const W = "#ffffff";
    const K = "#101010";
    const grid = makeGrid(
      [
        [1, 1, 1],
        [1, 1, 1],
        [1, 1, 1],
      ],
      [
        [W, W, W],
        [W, K, W],
        [W, W, W],
      ],
    );
    expect(estimateBackground(grid)).toBe("#ffffff");
    const opts = recipeToStitchOptions({
      threshold: 0.0001,
      unitSource: "bands",
      colorMode: "sampled",
      bgKey: "#ffffff",
      bgTolerance: 0.1,
    });
    const units = gridToUnits(grid, opts);
    expect(units).toHaveLength(1);
    expect(units[0]).toMatchObject({ r: 1, c: 1, color: "#101010" });
  });

  it("invert flips which cells stitch", () => {
    const grid = makeGrid([[0, 1]]);
    const opts = recipeToStitchOptions({
      threshold: 0.5,
      invert: true,
      unitSource: "bands",
      colorMode: "mono",
    });
    const units = gridToUnits(grid, opts);
    expect(units).toHaveLength(1);
    expect(units[0].c).toBe(0); // the 0 -> inverted to 1
  });
});
