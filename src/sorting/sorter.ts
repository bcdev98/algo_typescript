/**
 * Sorting Algorithms
 *
 * Design patterns
 * ───────────────
 *   Template Method — Sorter.sort() is the fixed skeleton; _sortImpl() is the
 *                     hook that each concrete strategy overrides.
 *   Strategy        — MergeSorter / QuickSorter / HeapSorter are interchangeable
 *                     algorithm objects.
 *   Factory         — SorterFactory decouples client code from concrete classes
 *                     and supports runtime registration of new strategies.
 *
 * TypeScript features
 * ───────────────────
 *   - Abstract classes    — Sorter is an abstract base with abstract methods
 *   - Generics            — Sorter<T> works with any comparable type
 *   - Generator functions — steps() uses function* and yield
 *   - Map registry        — SorterFactory uses a Map for O(1) lookup
 */


// ──────────────────────────────────────────────────────────────────────────────
// Base class — Template Method skeleton
// ──────────────────────────────────────────────────────────────────────────────

export abstract class Sorter<T> {
  /**
   * Fixed skeleton: validate → copy → delegate to _sortImpl → return.
   */
  sort(data: T[]): T[] {
    if (data.length === 0) return [];
    const buf = [...data];
    this._sortImpl(buf);
    return buf;
  }

  /** Sort data in-place. Implemented by each concrete strategy. */
  protected abstract _sortImpl(data: T[]): void;

  /** Yield a snapshot of the list after each significant operation. */
  abstract steps(data: T[]): Generator<T[], void, unknown>;
}


// ──────────────────────────────────────────────────────────────────────────────
// Concrete Strategies
// ──────────────────────────────────────────────────────────────────────────────

export class MergeSorter<T> extends Sorter<T> {
  protected _sortImpl(data: T[]): void {
    mergeSort(data, 0, data.length - 1);
  }

  *steps(data: T[]): Generator<T[], void, unknown> {
    const buf = [...data];
    yield* mergeSortSteps(buf, 0, buf.length - 1);
    yield [...buf];
  }
}


export class QuickSorter<T> extends Sorter<T> {
  protected _sortImpl(data: T[]): void {
    quickSort(data, 0, data.length - 1);
  }

  *steps(data: T[]): Generator<T[], void, unknown> {
    const buf = [...data];
    yield* quickSortSteps(buf, 0, buf.length - 1);
    yield [...buf];
  }
}


export class HeapSorter<T> extends Sorter<T> {
  protected _sortImpl(data: T[]): void {
    heapSort(data);
  }

  *steps(data: T[]): Generator<T[], void, unknown> {
    const buf = [...data];
    const n = buf.length;
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
      heapify(buf, n, i);
      yield [...buf];
    }
    for (let i = n - 1; i > 0; i--) {
      [buf[0], buf[i]] = [buf[i], buf[0]];
      heapify(buf, i, 0);
      yield [...buf];
    }
  }
}


// ──────────────────────────────────────────────────────────────────────────────
// Factory
// ──────────────────────────────────────────────────────────────────────────────

type SorterConstructor<T> = new () => Sorter<T>;

export class SorterFactory {
  private static _registry: Map<string, SorterConstructor<unknown>> = new Map([
    ['merge', MergeSorter as SorterConstructor<unknown>],
    ['quick', QuickSorter as SorterConstructor<unknown>],
    ['heap',  HeapSorter  as SorterConstructor<unknown>],
  ]);

  static create<T>(name: string): Sorter<T> {
    const key = name.toLowerCase();
    const Ctor = this._registry.get(key);
    if (!Ctor) {
      throw new Error(`Unknown sorter "${name}". Available: ${this.available().join(', ')}`);
    }
    return new Ctor() as Sorter<T>;
  }

  static register<T>(name: string, sorterCls: SorterConstructor<T>): void {
    this._registry.set(name.toLowerCase(), sorterCls as SorterConstructor<unknown>);
  }

  static available(): string[] {
    return [...this._registry.keys()];
  }
}


// ──────────────────────────────────────────────────────────────────────────────
// Private algorithm helpers
// ──────────────────────────────────────────────────────────────────────────────

// ── Merge Sort ────────────────────────────────────────────────────────────────

function mergeSort<T>(data: T[], lo: number, hi: number): void {
  if (lo >= hi) return;
  const mid = Math.floor((lo + hi) / 2);
  mergeSort(data, lo, mid);
  mergeSort(data, mid + 1, hi);
  merge(data, lo, mid, hi);
}

function merge<T>(data: T[], lo: number, mid: number, hi: number): void {
  const left = data.slice(lo, mid + 1);
  const right = data.slice(mid + 1, hi + 1);
  let i = 0, j = 0, k = lo;
  while (i < left.length && j < right.length) {
    if (left[i] <= right[j]) {
      data[k++] = left[i++];
    } else {
      data[k++] = right[j++];
    }
  }
  while (i < left.length) data[k++] = left[i++];
  while (j < right.length) data[k++] = right[j++];
}

function* mergeSortSteps<T>(data: T[], lo: number, hi: number): Generator<T[], void, unknown> {
  if (lo >= hi) return;
  const mid = Math.floor((lo + hi) / 2);
  yield* mergeSortSteps(data, lo, mid);
  yield* mergeSortSteps(data, mid + 1, hi);
  merge(data, lo, mid, hi);
  yield [...data];
}


// ── Quick Sort ────────────────────────────────────────────────────────────────

function quickSort<T>(data: T[], lo: number, hi: number): void {
  if (lo >= hi) return;
  const p = partition(data, lo, hi);
  quickSort(data, lo, p - 1);
  quickSort(data, p + 1, hi);
}

function partition<T>(data: T[], lo: number, hi: number): number {
  const pivot = data[hi];
  let i = lo - 1;
  for (let j = lo; j < hi; j++) {
    if (data[j] <= pivot) {
      i++;
      [data[i], data[j]] = [data[j], data[i]];
    }
  }
  [data[i + 1], data[hi]] = [data[hi], data[i + 1]];
  return i + 1;
}

function* quickSortSteps<T>(data: T[], lo: number, hi: number): Generator<T[], void, unknown> {
  if (lo >= hi) return;
  const p = partition(data, lo, hi);
  yield [...data];
  yield* quickSortSteps(data, lo, p - 1);
  yield* quickSortSteps(data, p + 1, hi);
}


// ── Heap Sort ─────────────────────────────────────────────────────────────────

function heapify<T>(data: T[], n: number, i: number): void {
  let largest = i;
  const l = 2 * i + 1;
  const r = 2 * i + 2;
  if (l < n && data[l] > data[largest]) largest = l;
  if (r < n && data[r] > data[largest]) largest = r;
  if (largest !== i) {
    [data[i], data[largest]] = [data[largest], data[i]];
    heapify(data, n, largest);
  }
}

function heapSort<T>(data: T[]): void {
  const n = data.length;
  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    heapify(data, n, i);
  }
  for (let i = n - 1; i > 0; i--) {
    [data[0], data[i]] = [data[i], data[0]];
    heapify(data, i, 0);
  }
}
