/**
 * Searching Algorithms
 *
 * Design patterns
 * ───────────────
 *   Strategy — BinarySearcher and LinearSearcher share the Searcher interface;
 *              client code picks an implementation at runtime via SearcherFactory.
 *   Factory  — SearcherFactory maps string keys to concrete Searcher classes.
 *
 * TypeScript features
 * ───────────────────
 *   - Abstract classes    — Searcher<T> is an abstract Strategy
 *   - Readonly class      — SearchResult fields are readonly (frozen equivalent)
 *   - Generics            — Searcher<T> works with any comparable element type
 *   - Generator functions — steps() uses function* and yield
 */


// ──────────────────────────────────────────────────────────────────────────────
// Result value object
// ──────────────────────────────────────────────────────────────────────────────

export class SearchResult {
  readonly index: number;
  readonly comparisons: number;
  readonly found: boolean;

  constructor(index: number, comparisons: number) {
    this.index = index;
    this.comparisons = comparisons;
    this.found = index !== -1;
  }
}


// ──────────────────────────────────────────────────────────────────────────────
// Strategy interface
// ──────────────────────────────────────────────────────────────────────────────

export abstract class Searcher<T> {
  abstract search(data: T[], target: T): SearchResult;
  abstract steps(data: T[], target: T): Generator<[number, number], void, unknown>;
}


// ──────────────────────────────────────────────────────────────────────────────
// Concrete Strategies
// ──────────────────────────────────────────────────────────────────────────────

export class BinarySearcher<T> extends Searcher<T> {
  search(data: T[], target: T): SearchResult {
    let lo = 0, hi = data.length - 1, comparisons = 0;
    while (lo <= hi) {
      const mid = Math.floor((lo + hi) / 2);
      comparisons++;
      if (data[mid] === target) {
        return new SearchResult(mid, comparisons);
      } else if (data[mid] < target) {
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return new SearchResult(-1, comparisons);
  }

  *steps(data: T[], target: T): Generator<[number, number], void, unknown> {
    let lo = 0, hi = data.length - 1;
    while (lo <= hi) {
      yield [lo, hi];
      const mid = Math.floor((lo + hi) / 2);
      if (data[mid] === target) return;
      else if (data[mid] < target) lo = mid + 1;
      else hi = mid - 1;
    }
  }
}


export class LinearSearcher<T> extends Searcher<T> {
  search(data: T[], target: T): SearchResult {
    for (let i = 0; i < data.length; i++) {
      if (data[i] === target) return new SearchResult(i, i + 1);
    }
    return new SearchResult(-1, data.length);
  }

  *steps(data: T[], target: T): Generator<[number, number], void, unknown> {
    for (let i = 0; i < data.length; i++) {
      yield [i, i];
      if (data[i] === target) return;
    }
  }
}


// ──────────────────────────────────────────────────────────────────────────────
// Factory
// ──────────────────────────────────────────────────────────────────────────────

type SearcherConstructor<T> = new () => Searcher<T>;

export class SearcherFactory {
  private static _registry: Map<string, SearcherConstructor<unknown>> = new Map([
    ['binary', BinarySearcher as SearcherConstructor<unknown>],
    ['linear', LinearSearcher as SearcherConstructor<unknown>],
  ]);

  static create<T>(name: string): Searcher<T> {
    const key = name.toLowerCase();
    const Ctor = this._registry.get(key);
    if (!Ctor) {
      throw new Error(`Unknown searcher "${name}". Available: ${[...this._registry.keys()].join(', ')}`);
    }
    return new Ctor() as Searcher<T>;
  }

  static register<T>(name: string, searcherCls: SearcherConstructor<T>): void {
    this._registry.set(name.toLowerCase(), searcherCls as SearcherConstructor<unknown>);
  }
}
