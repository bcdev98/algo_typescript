import { BinarySearcher, LinearSearcher, SearchResult, SearcherFactory } from '../src/searching';

const DATA = [1, 3, 5, 7, 9, 11, 13];

describe.each([
  ['BinarySearcher', new BinarySearcher<number>()],
  ['LinearSearcher', new LinearSearcher<number>()],
] as const)('%s', (_name, searcher) => {
  it('finds existing element', () => {
    const result = searcher.search(DATA, 7);
    expect(result.found).toBe(true);
    expect(DATA[result.index]).toBe(7);
  });

  it('returns not found for missing element', () => {
    const result = searcher.search(DATA, 4);
    expect(result.found).toBe(false);
    expect(result.index).toBe(-1);
  });

  it('finds first element', () => {
    expect(searcher.search(DATA, 1).index).toBe(0);
  });

  it('finds last element', () => {
    const r = searcher.search(DATA, 13);
    expect(r.found).toBe(true);
    expect(r.index).toBe(DATA.length - 1);
  });

  it('handles empty array', () => {
    expect(searcher.search([], 1).found).toBe(false);
  });
});

describe('SearchResult', () => {
  it('has correct index and comparisons', () => {
    const r = new SearchResult(2, 3);
    expect(r.index).toBe(2);
    expect(r.comparisons).toBe(3);
  });

  it('derives found from index', () => {
    expect(new SearchResult(0, 1).found).toBe(true);
    expect(new SearchResult(-1, 5).found).toBe(false);
  });
});

describe('BinarySearcher vs LinearSearcher comparisons', () => {
  it('binary uses fewer comparisons for large sorted arrays', () => {
    const data = Array.from({ length: 1000 }, (_, i) => i);
    const b = new BinarySearcher<number>().search(data, 999);
    const l = new LinearSearcher<number>().search(data, 999);
    expect(b.comparisons).toBeLessThan(l.comparisons);
  });
});

describe('BinarySearcher steps', () => {
  it('each step narrows the window', () => {
    const windows = [...new BinarySearcher<number>().steps([1, 3, 5, 7, 9], 9)];
    for (let i = 0; i < windows.length - 1; i++) {
      const [, hi1] = windows[i];
      const [lo2, hi2] = windows[i + 1];
      expect(hi2 - lo2).toBeLessThanOrEqual(hi1 - windows[i][0]);
    }
  });
});

describe('SearcherFactory', () => {
  it('creates correct types', () => {
    expect(SearcherFactory.create('binary')).toBeInstanceOf(BinarySearcher);
    expect(SearcherFactory.create('linear')).toBeInstanceOf(LinearSearcher);
  });

  it('throws on unknown searcher', () => {
    expect(() => SearcherFactory.create('exponential')).toThrow();
  });
});
