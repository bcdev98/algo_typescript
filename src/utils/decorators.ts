/**
 * Utility decorators used across the algorithm modules.
 *
 * Design patterns demonstrated
 * ────────────────────────────
 *   Higher-order functions / Decorator pattern
 *
 * TypeScript features
 * ───────────────────
 *   - Closures       — cache Map lives in the closure of memoize
 *   - Generics       — preserves return type of the wrapped function
 *   - performance.now / Date.now — wall-clock timing
 */


// ──────────────────────────────────────────────────────────────────────────────
// timer
// ──────────────────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function timer<T extends (...args: any[]) => any>(fn: T): T {
  const wrapped = function (...args: Parameters<T>): ReturnType<T> {
    const t0 = performance.now();
    const result = fn(...args) as ReturnType<T>;
    const elapsed = ((performance.now() - t0) / 1000).toFixed(6);
    console.log(`[timer] ${fn.name} → ${elapsed}s`);
    return result;
  };
  Object.defineProperty(wrapped, 'name', { value: fn.name });
  return wrapped as T;
}


// ──────────────────────────────────────────────────────────────────────────────
// trace
// ──────────────────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function trace<T extends (...args: any[]) => any>(fn: T): T {
  let depth = 0;
  const wrapped = function (...args: Parameters<T>): ReturnType<T> {
    const pad = '  '.repeat(depth);
    const argStr = args.map((a) => JSON.stringify(a)).join(', ');
    console.log(`${pad}call ${fn.name}(${argStr})`);
    depth++;
    const result = fn(...args) as ReturnType<T>;
    depth--;
    console.log(`${pad}return ${JSON.stringify(result)}`);
    return result;
  };
  Object.defineProperty(wrapped, 'name', { value: fn.name });
  return wrapped as T;
}


// ──────────────────────────────────────────────────────────────────────────────
// memoize
// ──────────────────────────────────────────────────────────────────────────────

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface Memoized<T extends (...args: any[]) => any> {
  (...args: Parameters<T>): ReturnType<T>;
  cache: Map<string, ReturnType<T>>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function memoize<T extends (...args: any[]) => any>(fn: T): Memoized<T> {
  const cache = new Map<string, ReturnType<T>>();

  const wrapped = function (...args: Parameters<T>): ReturnType<T> {
    const key = JSON.stringify(args);
    if (!cache.has(key)) {
      cache.set(key, fn(...args) as ReturnType<T>);
    }
    return cache.get(key)!;
  };

  wrapped.cache = cache;
  Object.defineProperty(wrapped, 'name', { value: fn.name });
  return wrapped as Memoized<T>;
}
