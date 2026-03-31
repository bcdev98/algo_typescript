import {
  permutations,
  subsets,
  combinationSum,
  nQueens,
  nQueensBoards,
} from '../src/recursionBacktracking';

// ──────────────────────────────────────────────────────────────────────────────
// Permutations
// ──────────────────────────────────────────────────────────────────────────────

describe('permutations', () => {
  it('generates 3! = 6 permutations', () => {
    expect([...permutations([1, 2, 3])]).toHaveLength(6);
  });

  it('all permutations are unique', () => {
    const result = [...permutations([1, 2, 3])];
    const unique = new Set(result.map((p) => JSON.stringify(p)));
    expect(unique.size).toBe(6);
  });

  it('matches all orderings for [1,2,3,4]', () => {
    const items = [1, 2, 3, 4];
    const ours = [...permutations(items)].map((p) => [...p].sort().join());
    // Count should be 4! = 24
    expect(ours).toHaveLength(24);
  });

  it('handles empty array', () => {
    expect([...permutations([])]).toEqual([[]]);
  });

  it('handles single element', () => {
    expect([...permutations([42])]).toEqual([[42]]);
  });
});


// ──────────────────────────────────────────────────────────────────────────────
// Subsets
// ──────────────────────────────────────────────────────────────────────────────

describe('subsets', () => {
  it('generates 2^3 = 8 subsets', () => {
    expect([...subsets([1, 2, 3])]).toHaveLength(8);
  });

  it('includes empty and full subsets', () => {
    const result = [...subsets([1, 2, 3])].map((s) => JSON.stringify(s));
    expect(result).toContain(JSON.stringify([]));
    expect(result).toContain(JSON.stringify([1, 2, 3]));
  });

  it('handles empty input', () => {
    expect([...subsets([])]).toEqual([[]]);
  });
});


// ──────────────────────────────────────────────────────────────────────────────
// Combination Sum
// ──────────────────────────────────────────────────────────────────────────────

describe('combinationSum', () => {
  it('finds combinations summing to 7', () => {
    const result = [...combinationSum([2, 3, 6, 7], 7)].map((r) => [...r].sort());
    const sorted = result.map((r) => JSON.stringify(r)).sort();
    expect(sorted).toContain(JSON.stringify([2, 2, 3]));
    expect(sorted).toContain(JSON.stringify([7]));
    expect(sorted).toHaveLength(2);
  });

  it('returns empty when no solution', () => {
    expect([...combinationSum([2, 4], 3)]).toHaveLength(0);
  });

  it('all combinations sum to target', () => {
    const target = 8;
    for (const combo of combinationSum([2, 3, 5], target)) {
      expect(combo.reduce((a, b) => a + b, 0)).toBe(target);
    }
  });

  it('allows element reuse', () => {
    const result = [...combinationSum([2], 6)].map((r) => JSON.stringify(r));
    expect(result).toContain(JSON.stringify([2, 2, 2]));
  });
});


// ──────────────────────────────────────────────────────────────────────────────
// N-Queens
// ──────────────────────────────────────────────────────────────────────────────

const QUEEN_SOLUTION_COUNTS: [number, number][] = [
  [1, 1], [4, 2], [5, 10], [6, 4], [8, 92],
];

describe('nQueens', () => {
  test.each(QUEEN_SOLUTION_COUNTS)('n=%i has %i solutions', (n, count) => {
    expect([...nQueens(n)]).toHaveLength(count);
  });

  it('no two queens conflict', () => {
    for (const n of [4, 5, 6]) {
      for (const placement of nQueens(n)) {
        expect(placement).toHaveLength(n);
        const cols  = new Set(placement);
        const diag1 = new Set(placement.map((c, r) => r - c));
        const diag2 = new Set(placement.map((c, r) => r + c));
        expect(cols.size).toBe(n);
        expect(diag1.size).toBe(n);
        expect(diag2.size).toBe(n);
      }
    }
  });
});

describe('nQueensBoards', () => {
  it('boards have correct shape', () => {
    for (const board of nQueensBoards(4)) {
      expect(board).toHaveLength(4);
      for (const row of board) {
        expect(row).toHaveLength(4);
        expect(row.split('').filter((c) => c === 'Q')).toHaveLength(1);
      }
    }
  });
});
