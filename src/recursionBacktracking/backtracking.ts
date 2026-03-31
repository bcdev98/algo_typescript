/**
 * Recursion & Backtracking
 *
 * Design patterns
 * ───────────────
 *   Template Method (informal) — every backtracking function follows the same
 *   skeleton: choose → recurse → unchoose (undo). The "choose / unchoose" steps
 *   are the variable parts.
 *
 * TypeScript features
 * ───────────────────
 *   - Generator functions + yield* — solutions produced lazily
 *   - Set arithmetic               — N-Queens conflict detection
 *   - Spread for immutable copies  — permutations avoids mutation
 *   - Early pruning                — combinationSum sorts + breaks on overflow
 *
 * Problems
 * ────────
 *   Permutations    — all orderings of an array
 *   Subsets         — power set (all subsets of an array)
 *   Combination Sum — combinations that reach a target (reuse allowed)
 *   N-Queens        — all solutions as column-placement arrays or ASCII boards
 */


// ──────────────────────────────────────────────────────────────────────────────
// Permutations
// ──────────────────────────────────────────────────────────────────────────────

export function* permutations<T>(items: T[]): Generator<T[], void, unknown> {
  if (items.length <= 1) {
    yield [...items];
    return;
  }
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    const rest = [...items.slice(0, i), ...items.slice(i + 1)];
    for (const perm of permutations(rest)) {
      yield [item, ...perm];
    }
  }
}


// ──────────────────────────────────────────────────────────────────────────────
// Subsets (power set)
// ──────────────────────────────────────────────────────────────────────────────

export function* subsets<T>(items: T[]): Generator<T[], void, unknown> {
  function* backtrack(start: number, current: T[]): Generator<T[], void, unknown> {
    yield [...current];
    for (let i = start; i < items.length; i++) {
      current.push(items[i]);
      yield* backtrack(i + 1, current);
      current.pop();
    }
  }
  yield* backtrack(0, []);
}


// ──────────────────────────────────────────────────────────────────────────────
// Combination Sum
// ──────────────────────────────────────────────────────────────────────────────

export function* combinationSum(
  candidates: number[],
  target: number,
): Generator<number[], void, unknown> {
  const sorted = [...candidates].sort((a, b) => a - b);

  function* backtrack(start: number, remaining: number, path: number[]): Generator<number[], void, unknown> {
    if (remaining === 0) {
      yield [...path];
      return;
    }
    for (let i = start; i < sorted.length; i++) {
      const c = sorted[i];
      if (c > remaining) break;
      path.push(c);
      yield* backtrack(i, remaining - c, path);
      path.pop();
    }
  }

  yield* backtrack(0, target, []);
}


// ──────────────────────────────────────────────────────────────────────────────
// N-Queens
// ──────────────────────────────────────────────────────────────────────────────

export function* nQueens(n: number): Generator<number[], void, unknown> {
  const cols  = new Set<number>();
  const diag1 = new Set<number>(); // row - col
  const diag2 = new Set<number>(); // row + col
  const placement: number[] = [];

  function* place(row: number): Generator<number[], void, unknown> {
    if (row === n) {
      yield [...placement];
      return;
    }
    for (let col = 0; col < n; col++) {
      if (cols.has(col) || diag1.has(row - col) || diag2.has(row + col)) continue;
      cols.add(col); diag1.add(row - col); diag2.add(row + col);
      placement.push(col);
      yield* place(row + 1);
      cols.delete(col); diag1.delete(row - col); diag2.delete(row + col);
      placement.pop();
    }
  }

  yield* place(0);
}

export function* nQueensBoards(n: number): Generator<string[], void, unknown> {
  for (const placement of nQueens(n)) {
    yield placement.map((col) => '.'.repeat(col) + 'Q' + '.'.repeat(n - col - 1));
  }
}
