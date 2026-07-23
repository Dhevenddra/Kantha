import { describe, it, expect } from "vitest";
import { UNITS, isMotifUnit, isDense } from "./units";
import { mulberry32, hexToRGB, luma } from "./rng";

describe("UNITS glyph table", () => {
  it("has all expected units", () => {
    for (const k of [
      "cross", "slash", "back", "vert", "horiz", "half", "box", "vee", "plus",
      "weave3", "weave5", "hatchH", "hatchV", "hatchR", "hatchL", "crossH",
      "satin", "tweed", "circleFill", "diamondFill", "heartFill", "starFill",
      "leaf", "sunburst", "dot",
    ]) {
      expect(UNITS[k], k).toBeTruthy();
      expect(UNITS[k].legs.length, k).toBeGreaterThan(0);
    }
  });

  // Leg counts are a structural fingerprint of the generators.
  it("matches known leg counts from the original generators", () => {
    expect(UNITS.cross.legs.length).toBe(2);
    expect(UNITS.weave3.legs.length).toBe(6); // rows(3)+cols(3)
    expect(UNITS.weave5.legs.length).toBe(10);
    expect(UNITS.hatchH.legs.length).toBe(6);
    expect(UNITS.satin.legs.length).toBe(13); // diag(7) = 2*7-1
    expect(UNITS.crossH.legs.length).toBe(14); // 2*(2*4-1)
    expect(UNITS.tweed.legs.length).toBe(13); // rows(3)=3 + diag(3)=5 + diag(3)=5
    expect(UNITS.sunburst.legs.length).toBe(12);
  });

  it("keeps all normalized coords within [0,1]", () => {
    for (const [k, u] of Object.entries(UNITS)) {
      for (const l of u.legs) {
        for (const p of l) {
          expect(p[0], `${k} x`).toBeGreaterThanOrEqual(0);
          expect(p[0], `${k} x`).toBeLessThanOrEqual(1);
          expect(p[1], `${k} y`).toBeGreaterThanOrEqual(0);
          expect(p[1], `${k} y`).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it("flags motif and dense units", () => {
    expect(isMotifUnit("heartFill")).toBe(true);
    expect(isMotifUnit("cross")).toBe(false);
    expect(isDense("satin")).toBe(true);
    expect(isDense("cross")).toBe(false);
  });
});

describe("rng + color", () => {
  it("mulberry32 is deterministic", () => {
    const a = mulberry32(11);
    const b = mulberry32(11);
    expect(a()).toBe(b());
    expect(a()).toBe(b());
  });

  it("hexToRGB and luma", () => {
    expect(hexToRGB("#ffffff")).toEqual([1, 1, 1]);
    expect(hexToRGB("#000000")).toEqual([0, 0, 0]);
    expect(luma(255, 255, 255)).toBeCloseTo(1);
    expect(luma(0, 0, 0)).toBe(0);
  });
});
