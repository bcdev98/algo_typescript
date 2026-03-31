import {
  fibTopDown,
  fibIterative,
  fibGenerator,
  knapsack,
  knapsackItems,
  lcsLength,
  lcsString,
  coinChange,
  lisLength,
} from '../src/dynamicProgramming';

const FIB_CASES: [number, number][] = [
  [0, 0], [1, 1], [2, 1], [6, 8], [10, 55], [20, 6765],
];

describe('Fibonacci — fibTopDown', () => {
  test.each(FIB_CASES)('fib(%i) === %i', (n, expected) => {
    expect(fibTopDown(n)).toBe(expected);
  });

  it('populates cache', () => {
    fibTopDown.cache.clear();
    fibTopDown(5);
    expect(fibTopDown.cache.has(JSON.stringify([5]))).toBe(true);
  });
});

describe('Fibonacci — fibIterative', () => {
  test.each(FIB_CASES)('fib(%i) === %i', (n, expected) => {
    expect(fibIterative(n)).toBe(expected);
  });
});

describe('Fibonacci — fibGenerator', () => {
  it('first 10 values are correct', () => {
    const gen = fibGenerator();
    const result = Array.from({ length: 10 }, () => gen.next().value);
    expect(result).toEqual([0, 1, 1, 2, 3, 5, 8, 13, 21, 34]);
  });
});

describe('Knapsack', () => {
  it('basic case', () => {
    expect(knapsack([2, 3, 4, 5], [3, 4, 5, 6], 5)).toBe(7);
  });

  it('zero capacity returns 0', () => {
    expect(knapsack([1, 2], [10, 20], 0)).toBe(0);
  });
});

describe('Knapsack with item reconstruction', () => {
  it('returns correct max value and valid items', () => {
    const weights = [1, 3, 4, 5];
    const values  = [1, 4, 5, 7];
    const [maxVal, chosen] = knapsackItems(weights, values, 7);
    expect(maxVal).toBe(9);
    expect(chosen.reduce((s, i) => s + values[i], 0)).toBe(maxVal);
    expect(chosen.reduce((s, i) => s + weights[i], 0)).toBeLessThanOrEqual(7);
  });
});

describe('LCS', () => {
  it('lcsLength returns correct lengths', () => {
    expect(lcsLength('ABCBDAB', 'BDCAB')).toBe(4);
    expect(lcsLength('', 'ABC')).toBe(0);
    expect(lcsLength('AAA', 'AAA')).toBe(3);
  });

  it('lcsString returns a valid subsequence', () => {
    const result = lcsString('ABCBDAB', 'BDCAB');
    expect(result.length).toBe(4);

    const isSubseq = (sub: string, s: string): boolean => {
      let idx = 0;
      for (const c of s) {
        if (c === sub[idx]) idx++;
        if (idx === sub.length) return true;
      }
      return false;
    };

    expect(isSubseq(result, 'ABCBDAB')).toBe(true);
    expect(isSubseq(result, 'BDCAB')).toBe(true);
  });
});

describe('Coin Change', () => {
  it('returns fewest coins', () => {
    expect(coinChange([1, 5, 10, 25], 41)).toBe(4);
  });

  it('returns -1 when impossible', () => {
    expect(coinChange([2], 3)).toBe(-1);
  });

  it('returns 0 for amount 0', () => {
    expect(coinChange([1, 2, 5], 0)).toBe(0);
  });
});

describe('LIS Length', () => {
  it('returns correct LIS length', () => {
    expect(lisLength([10, 9, 2, 5, 3, 7, 101, 18])).toBe(4);
    expect(lisLength([0, 1, 0, 3, 2, 3])).toBe(4);
    expect(lisLength([7, 7, 7, 7])).toBe(1);
    expect(lisLength([])).toBe(0);
  });
});
