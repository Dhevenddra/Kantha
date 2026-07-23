"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { StitchLogo } from "@/components/site/stitch-logo";
import { StitchSurface } from "@/components/stitch/stitch-surface";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getAudio, type ImageStitchConfig } from "@/lib/stitch";
import {
  makeBoard,
  trySwap,
  hasMove,
  areAdjacent,
  type Board,
  type Pos,
} from "@/lib/game/match3";

// Gems are stitched motif units — our own colorful glyphs.
const GEMS: { config: ImageStitchConfig; color: string }[] = [
  { unit: "heartFill", color: "#C20D26" },
  { unit: "starFill", color: "#FFB73A" },
  { unit: "circleFill", color: "#2859C0" },
  { unit: "diamondFill", color: "#268717" },
  { unit: "sunburst", color: "#E82D82" },
].map((g) => ({
  color: g.color,
  config: {
    version: 1,
    name: "gem",
    cols: 1,
    rows: 1,
    cell: 120,
    insetPct: 0.12,
    style: { color: g.color, width: 1.6, sheen: true, shadow: true, holes: false },
    anim: { mode: "together", legDur: 190, stagger: 0, order: "ltr", waveDir: "right" },
    units: [{ r: 0, c: 0, unit: g.unit, color: g.color }],
  },
}));

export default function GamePage() {
  const gems = GEMS;
  const gemCount = GEMS.length;
  const [board, setBoard] = useState<Board | null>(() => makeBoard(GEMS.length));
  const [score, setScore] = useState(0);
  const [moves, setMoves] = useState(0);
  const [best, setBest] = useState(0);
  const [selected, setSelected] = useState<Pos | null>(null);
  const [invalid, setInvalid] = useState<Pos | null>(null);
  const [soundOn, setSoundOn] = useState(true);

  const newGame = useCallback(() => {
    if (!gemCount) return;
    setBoard(makeBoard(gemCount));
    setScore(0);
    setMoves(0);
    setSelected(null);
  }, [gemCount]);

  useEffect(() => {
    setBest((b) => Math.max(b, score));
  }, [score]);

  // Reshuffle if stuck.
  useEffect(() => {
    if (!board || !gemCount) return;
    if (!hasMove(board, gemCount)) {
      const t = setTimeout(() => setBoard(makeBoard(gemCount)), 600);
      return () => clearTimeout(t);
    }
  }, [board, gemCount]);

  const onTile = (r: number, c: number) => {
    if (!board) return;
    const audio = getAudio();
    if (soundOn) audio.enabled = true;
    audio.resume();

    const pos = { r, c };
    if (!selected) return setSelected(pos);
    if (selected.r === r && selected.c === c) return setSelected(null);
    if (!areAdjacent(selected, pos)) return setSelected(pos);

    const res = trySwap(board, selected, pos, gemCount);
    if (res.valid) {
      setBoard(res.board);
      setScore((s) => s + res.cleared * 10);
      setMoves((m) => m + 1);
      setSelected(null);
      if (soundOn) {
        for (let i = 0; i < Math.min(res.cleared, 4); i++) setTimeout(() => audio.pull(), i * 70);
        setTimeout(() => audio.punch(res.cleared), 120);
      }
    } else {
      setInvalid(pos);
      setSelected(null);
      setTimeout(() => setInvalid(null), 260);
    }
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
          <h1 className="text-lg font-semibold">Stitch Match</h1>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span>
            Score <b className="tabular-nums">{score}</b>
          </span>
          <span className="text-muted-foreground">
            Best <b className="tabular-nums">{best}</b>
          </span>
          <span className="text-muted-foreground">
            Moves <b className="tabular-nums">{moves}</b>
          </span>
          <Button size="sm" variant="outline" onClick={() => setSoundOn((s) => !s)}>
            {soundOn ? "🔊" : "🔇"}
          </Button>
          <Button size="sm" onClick={newGame}>
            New game
          </Button>
        </div>
      </header>

      <div className="flex flex-1 flex-col items-center justify-center gap-6 bg-[#efeae3] p-6">
        <p className="max-w-md text-center text-sm text-muted-foreground">
          Swap two adjacent embroidery gems to line up three of a kind. Matches pull
          out, and fresh gems stitch in from above. Hover a gem to ruffle its threads.
        </p>
        <div
          className="grid grid-cols-3 gap-3 rounded-2xl bg-white/60 p-3 shadow-lg"
          style={{ width: "min(88vw, 460px)" }}
        >
          {!board || !gems
            ? Array.from({ length: 9 }).map((_, i) => (
                <div key={i} className="aspect-square animate-pulse rounded-xl bg-black/5" />
              ))
            : board.map((row, r) =>
                row.map((gem, c) => {
                  const isSel = selected?.r === r && selected?.c === c;
                  const isBad = invalid?.r === r && invalid?.c === c;
                  return (
                    <button
                      key={`${r}-${c}`}
                      onClick={() => onTile(r, c)}
                      className={cn(
                        "relative aspect-square overflow-hidden rounded-xl border-2 bg-[#faf8f5] transition",
                        isSel
                          ? "border-primary ring-2 ring-primary/40"
                          : "border-transparent hover:border-muted-foreground/30",
                        isBad && "animate-pulse border-destructive",
                      )}
                    >
                      {gem != null && gems[gem] && (
                        <StitchSurface
                          key={`${r}-${c}-${gem}`}
                          image={gems[gem].config}
                          interactive
                          physics="jelly"
                          fit="contain"
                          background="#faf8f5"
                        />
                      )}
                    </button>
                  );
                }),
              )}
        </div>
      </div>
    </main>
  );
}
