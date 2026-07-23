import { describe, it, expect } from "vitest";
import { StitchEngine, quadPoint } from "./engine";
import { UNITS } from "./units";
import type { PlacedUnit, ThreadSegment } from "./types";

// Synthetic fixtures (no external data) — a little placed-unit grid + segments.
function grid(cols: number, rows: number, unit = "cross"): PlacedUnit[] {
  const out: PlacedUnit[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) out.push({ r, c, unit, color: "#c20d26" });
  return out;
}

describe("StitchEngine", () => {
  it("builds legs from placed units", () => {
    const placed = grid(4, 3, "satin");
    const eng = new StitchEngine(4, 3, 12);
    eng.loadPlaced(placed, { schedule: false });
    const expected = placed.length * UNITS.satin.legs.length;
    expect(eng.legs.length).toBe(expected);
    expect(eng.nodes.size).toBe(placed.length); // one node per occupied cell
  });

  it("places legs within the artwork bounds", () => {
    const eng = new StitchEngine(6, 5, 14);
    eng.inset = 0.08;
    eng.loadPlaced(grid(6, 5, "tweed"), { schedule: false });
    for (const l of eng.legs) {
      expect(l.x0).toBeGreaterThanOrEqual(0);
      expect(l.x0).toBeLessThanOrEqual(eng.W);
      expect(l.y0).toBeGreaterThanOrEqual(0);
      expect(l.y0).toBeLessThanOrEqual(eng.H);
    }
  });

  it("loads satin segments as legs", () => {
    const segs: ThreadSegment[] = [
      { ax: 10, ay: 10, bx: 40, by: 12, color: "#8e918e" },
      { ax: 12, ay: 20, bx: 44, by: 22, color: "#8e918e" },
      { ax: 14, ay: 30, bx: 46, by: 33, color: "#8e918e" },
    ];
    const eng = new StitchEngine(64, 40, 8);
    eng.loadSegments(segs, { material: "cotton", width: 1.2, schedule: false });
    expect(eng.legs.length).toBe(segs.length);
  });

  it("reveals all legs to progress=1", () => {
    const eng = new StitchEngine(3, 3, 12);
    eng.loadPlaced(grid(3, 3), { schedule: false });
    eng.revealAll();
    expect(eng.legs.every((l) => l.progress === 1 && l.drawn)).toBe(true);
  });

  it("quadPoint hits endpoints", () => {
    expect(quadPoint(0, 1, 2, 5, 6, 9, 10)).toEqual([1, 2]);
    expect(quadPoint(1, 1, 2, 5, 6, 9, 10)).toEqual([9, 10]);
  });
});
