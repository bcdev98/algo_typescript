/**
 * Dynamic Programming
 *
 * TypeScript features
 * ───────────────────
 *   - Map-based memoize   — replaces @functools.lru_cache and custom @memoize
 *   - Generator functions — fibGenerator produces Fibonacci numbers lazily
 *   - bisectLeft helper   — replaces bisect.bisect_left for O(n log n) LIS
 *
 * Classic problems covered
 * ────────────────────────
 *   Fibonacci          — top-down memoised, iterative, generator
 *   0/1 Knapsack       — DP table + item reconstruction
 *   Longest Common Subsequence — length + string reconstruction
 *   Coin Change        — minimum coins (bottom-up)
 *   Longest Increasing Subsequence — O(n log n) patience-sort approach
 */

import { memoize } from '../utils/decorators';


// ──────────────────────────────────────────────────────────────────────────────
// Fibonacci — three approaches
// ──────────────────────────────────────────────────────────────────────────────

const _fibTopDownImpl = memoize(function fibTopDown(n: number): number {
  if (n <= 1) return n;
  return _fibTopDownImpl(n - 1) + _fibTopDownImpl(n - 2);
});

export const fibTopDown = _fibTopDownImpl;

export function fibIterative(n: number): number {
  let a = 0, b = 1;
  for (let i = 0; i < n; i++) {
    [a, b] = [b, a + b];
  }
  return a;
}

export function* fibGenerator(): Generator<number, never, unknown> {
  let a = 0, b = 1;
  while (true) {
    yield a;
    [a, b] = [b, a + b];
  }
}


// ──────────────────────────────────────────────────────────────────────────────
// 0/1 Knapsack
// ──────────────────────────────────────────────────────────────────────────────

export function knapsack(weights: number[], values: number[], capacity: number): number {
  const n = weights.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    const wi = weights[i - 1];
    const vi = values[i - 1];
    for (let cap = 0; cap <= capacity; cap++) {
      dp[i][cap] = dp[i - 1][cap]; // skip
      if (wi <= cap) {
        dp[i][cap] = Math.max(dp[i][cap], dp[i - 1][cap - wi] + vi); // take
      }
    }
  }

  return dp[n][capacity];
}

export function knapsackItems(
  weights: number[],
  values: number[],
  capacity: number,
): [number, number[]] {
  const n = weights.length;
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(capacity + 1).fill(0));

  for (let i = 1; i <= n; i++) {
    const wi = weights[i - 1];
    const vi = values[i - 1];
    for (let cap = 0; cap <= capacity; cap++) {
      dp[i][cap] = dp[i - 1][cap];
      if (wi <= cap) {
        dp[i][cap] = Math.max(dp[i][cap], dp[i - 1][cap - wi] + vi);
      }
    }
  }

  const chosen: number[] = [];
  let cap = capacity;
  for (let i = n; i > 0; i--) {
    if (dp[i][cap] !== dp[i - 1][cap]) {
      chosen.push(i - 1);
      cap -= weights[i - 1];
    }
  }

  return [dp[n][capacity], chosen.reverse()];
}


// ──────────────────────────────────────────────────────────────────────────────
// Longest Common Subsequence
// ──────────────────────────────────────────────────────────────────────────────

export function lcsLength(s: string, t: string): number {
  const m = s.length, n = t.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (s[i - 1] === t[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }
  return dp[m][n];
}

export function lcsString(s: string, t: string): string {
  const m = s.length, n = t.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (s[i - 1] === t[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1;
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
  }

  const result: string[] = [];
  let i = m, j = n;
  while (i > 0 && j > 0) {
    if (s[i - 1] === t[j - 1]) {
      result.push(s[i - 1]);
      i--; j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }

  return result.reverse().join('');
}


// ──────────────────────────────────────────────────────────────────────────────
// Coin Change
// ──────────────────────────────────────────────────────────────────────────────

export function coinChange(coins: number[], amount: number): number {
  const dp: number[] = new Array(amount + 1).fill(Infinity);
  dp[0] = 0;
  for (let i = 1; i <= amount; i++) {
    for (const coin of coins) {
      if (coin <= i) {
        dp[i] = Math.min(dp[i], dp[i - coin] + 1);
      }
    }
  }
  return dp[amount] === Infinity ? -1 : dp[amount];
}


// ──────────────────────────────────────────────────────────────────────────────
// Longest Increasing Subsequence
// ──────────────────────────────────────────────────────────────────────────────

/** Binary search: first index in sorted array tails where tails[i] >= x. */
function bisectLeft(tails: number[], x: number): number {
  let lo = 0, hi = tails.length;
  while (lo < hi) {
    const mid = Math.floor((lo + hi) / 2);
    if (tails[mid] < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

export function lisLength(seq: number[]): number {
  const tails: number[] = [];
  for (const x of seq) {
    const pos = bisectLeft(tails, x);
    if (pos === tails.length) {
      tails.push(x);
    } else {
      tails[pos] = x;
    }
  }
  return tails.length;
}
