import { describe, it, expect } from "vitest";
import { StitchEngine } from "./engine";
import { unitDelay } from "./scheduling";
import type { PlacedUnit } from "./types";

function grid(cols: number, rows: number): PlacedUnit[] {
  const out: PlacedUnit[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      out.push({ r, c, unit: "cross", color: "#c20d26" });
  return out;
}

describe("unitDelay", () => {
  it("together mode has zero delay", () => {
    expect(
      unitDelay({ r: 3, c: 5 }, { mode: "together", stagger: 100, cols: 8, rows: 8, seed: 7 }),
    ).toBe(0);
  });
  it("wave-right increases with column", () => {
    const ctx = { mode: "wave" as const, stagger: 100, cols: 8, rows: 8, seed: 7, waveDir: "right" as const };
    expect(unitDelay({ r: 0, c: 0 }, ctx)).toBeLessThan(unitDelay({ r: 0, c: 5 }, ctx));
  });
  it("reading order increases down the grid", () => {
    const ctx = { mode: "coordinated" as const, stagger: 100, cols: 8, rows: 8, seed: 7, order: "ltr" as const };
    expect(unitDelay({ r: 0, c: 0 }, ctx)).toBeLessThan(unitDelay({ r: 4, c: 0 }, ctx));
  });
});

describe("scheduling + tick", () => {
  it("stitches on: progress goes 0 -> 1 over time", () => {
    const eng = new StitchEngine(4, 4, 12);
    eng.motion.mode = "together";
    eng.loadPlaced(grid(4, 4), { schedule: false });
    eng.scheduleAll(0);
    eng.tick(0);
    expect(eng.legs.some((l) => l.progress < 1)).toBe(true);
    const res = eng.tick(1e6);
    expect(res.allDone).toBe(true);
    expect(eng.legs.every((l) => l.drawn)).toBe(true);
  });

  it("reduced motion reveals instantly", () => {
    const eng = new StitchEngine(4, 4, 12);
    eng.reducedMotion = true;
    eng.loadPlaced(grid(4, 4), { schedule: false });
    eng.scheduleAll(0);
    expect(eng.legs.every((l) => l.progress === 1 && l.drawn)).toBe(true);
  });

  it("counts punches as legs complete", () => {
    const eng = new StitchEngine(2, 2, 12);
    eng.motion.mode = "together";
    eng.loadPlaced(grid(2, 2), { schedule: false });
    eng.scheduleAll(0);
    const res = eng.tick(1e6);
    expect(res.punches).toBeGreaterThan(0);
  });
});

describe("physics", () => {
  it("pointer near a node injects motion energy", () => {
    const eng = new StitchEngine(6, 6, 12);
    eng.loadPlaced(grid(6, 6), { schedule: false });
    eng.revealAll();
    // Idle first.
    eng.physicsStep();
    const node = eng.nodes.get("3,3")!;
    eng.setPointer(node.cx, node.cy, { active: true, down: true });
    const energy = eng.physicsStep();
    expect(energy).toBeGreaterThan(0);
    expect(Math.hypot(node.ox, node.oy)).toBeGreaterThan(0);
  });

  it("settles back to idle when pointer leaves", () => {
    const eng = new StitchEngine(6, 6, 12);
    eng.loadPlaced(grid(6, 6), { schedule: false });
    eng.revealAll();
    eng.setPointer(eng.W / 2, eng.H / 2, { active: true, down: true });
    for (let i = 0; i < 3; i++) eng.physicsStep();
    eng.clearPointer();
    for (let i = 0; i < 400; i++) eng.physicsStep();
    expect(eng.physicsIdle).toBe(true);
  });
});
