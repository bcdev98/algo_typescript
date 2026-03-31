import { MergeSorter, QuickSorter, HeapSorter, SorterFactory, Sorter } from '../src/sorting';

const SORTERS: Sorter<number>[] = [new MergeSorter(), new QuickSorter(), new HeapSorter()];
const CASES: [number[], number[]][] = [
  [[3, 1, 4, 1, 5, 9, 2, 6], [1, 1, 2, 3, 4, 5, 6, 9]],
  [[1],                        [1]],
  [[],                         []],
  [[2, 1],                     [1, 2]],
  [[9, 8, 7, 6, 5, 4, 3, 2, 1, 0], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]],
  [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]],
];

describe.each([
  ['MergeSorter', new MergeSorter<number>()],
  ['QuickSorter', new QuickSorter<number>()],
  ['HeapSorter',  new HeapSorter<number>()],
] as const)('%s', (_name, sorter) => {
  test.each(CASES)('sort(%p) === %p', (data, expected) => {
    expect(sorter.sort(data)).toEqual(expected);
  });

  it('does not mutate input', () => {
    const data = [5, 3, 1, 4, 2];
    const original = [...data];
    sorter.sort(data);
    expect(data).toEqual(original);
  });

  it('steps() yields intermediate snapshots ending sorted', () => {
    const data = [4, 2, 3, 1];
    const steps = [...sorter.steps(data)];
    expect(steps.length).toBeGreaterThan(0);
    expect(steps[steps.length - 1]).toEqual([1, 2, 3, 4]);
  });
});

describe('SorterFactory', () => {
  it('creates correct types', () => {
    expect(SorterFactory.create('merge')).toBeInstanceOf(MergeSorter);
    expect(SorterFactory.create('quick')).toBeInstanceOf(QuickSorter);
    expect(SorterFactory.create('heap')).toBeInstanceOf(HeapSorter);
  });

  it('is case-insensitive', () => {
    expect(SorterFactory.create('MERGE')).toBeInstanceOf(MergeSorter);
  });

  it('throws on unknown sorter', () => {
    expect(() => SorterFactory.create('bubble')).toThrow(/Unknown sorter/);
  });

  it('supports runtime registration', () => {
    class InsertionSorter extends MergeSorter<number> {}
    SorterFactory.register('insertion', InsertionSorter);
    expect(SorterFactory.create('insertion')).toBeInstanceOf(InsertionSorter);
  });
});
