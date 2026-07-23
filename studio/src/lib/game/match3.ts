// Pure match-3 logic for a 3x3 board. A "match" is a full row or column of the
// same gem. Matches clear, gems fall (gravity), and empty cells refill from the
// top. Framework-agnostic so it can be unit-tested without React.

export const SIZE = 3;

export type Cell = number | null;
export type Board = Cell[][]; // [row][col]

export interface Pos {
  r: number;
  c: number;
}

export function randGem(gemCount: number, rng: () => number = Math.random): number {
  return Math.floor(rng() * gemCount);
}

/** Coordinates of all cells that are part of a full row/column of equal gems. */
export function findMatches(b: Board): Pos[] {
  const hits = new Set<string>();
  for (let r = 0; r < SIZE; r++) {
    if (b[r][0] != null && b[r][0] === b[r][1] && b[r][1] === b[r][2]) {
      for (let c = 0; c < SIZE; c++) hits.add(`${r},${c}`);
    }
  }
  for (let c = 0; c < SIZE; c++) {
    if (b[0][c] != null && b[0][c] === b[1][c] && b[1][c] === b[2][c]) {
      for (let r = 0; r < SIZE; r++) hits.add(`${r},${c}`);
    }
  }
  return [...hits].map((s) => {
    const [r, c] = s.split(",").map(Number);
    return { r, c };
  });
}

export function cloneBoard(b: Board): Board {
  return b.map((row) => row.slice());
}

/** Gravity + refill a board that may contain nulls. Mutates and returns it. */
export function collapse(b: Board, gemCount: number, rng: () => number = Math.random): Board {
  for (let c = 0; c < SIZE; c++) {
    const col: number[] = [];
    for (let r = 0; r < SIZE; r++) if (b[r][c] != null) col.push(b[r][c] as number);
    while (col.length < SIZE) col.unshift(randGem(gemCount, rng));
    for (let r = 0; r < SIZE; r++) b[r][c] = col[r];
  }
  return b;
}

/** Resolve all cascading matches, returning how many cells cleared total. */
export function resolve(
  b: Board,
  gemCount: number,
  rng: () => number = Math.random,
): number {
  let cleared = 0;
  let guard = 0;
  for (;;) {
    const m = findMatches(b);
    if (!m.length || guard++ > 50) break;
    cleared += m.length;
    for (const { r, c } of m) b[r][c] = null;
    collapse(b, gemCount, rng);
  }
  return cleared;
}

/** A fresh board with no pre-existing matches. */
export function makeBoard(gemCount: number, rng: () => number = Math.random): Board {
  const b: Board = Array.from({ length: SIZE }, () =>
    Array.from({ length: SIZE }, () => randGem(gemCount, rng)),
  );
  // Silently settle any accidental starting matches.
  resolve(b, gemCount, rng);
  return b;
}

export function areAdjacent(a: Pos, b: Pos): boolean {
  return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
}

export interface SwapResult {
  valid: boolean;
  board: Board;
  cleared: number;
}

/**
 * Attempt to swap two adjacent cells. If it produces a match, resolve cascades
 * and return the new board + cleared count. Otherwise the swap is rejected.
 */
export function trySwap(
  board: Board,
  a: Pos,
  b: Pos,
  gemCount: number,
  rng: () => number = Math.random,
): SwapResult {
  if (!areAdjacent(a, b)) return { valid: false, board, cleared: 0 };
  const next = cloneBoard(board);
  const tmp = next[a.r][a.c];
  next[a.r][a.c] = next[b.r][b.c];
  next[b.r][b.c] = tmp;
  if (!findMatches(next).length) return { valid: false, board, cleared: 0 };
  const cleared = resolve(next, gemCount, rng);
  return { valid: true, board: next, cleared };
}

/** Is there any swap that would create a match? (else the board is stuck) */
export function hasMove(board: Board, gemCount: number): boolean {
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      for (const [dr, dc] of [
        [0, 1],
        [1, 0],
      ]) {
        const nr = r + dr;
        const nc = c + dc;
        if (nr >= SIZE || nc >= SIZE) continue;
        const t = cloneBoard(board);
        const tmp = t[r][c];
        t[r][c] = t[nr][nc];
        t[nr][nc] = tmp;
        if (findMatches(t).length) return true;
      }
    }
  }
  return false;
}
