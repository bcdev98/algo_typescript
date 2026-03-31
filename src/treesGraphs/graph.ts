/**
 * Graph Algorithms
 *
 * Design patterns
 * ───────────────
 *   Builder — Graph.fromEdges() is a static builder that constructs the graph
 *             from a compact edge list.
 *
 * TypeScript features
 * ───────────────────
 *   - Map for adjacency list — replaces defaultdict
 *   - readonly class fields  — Edge is an immutable value object
 *   - Generator functions    — bfs / dfs / dfsRecursive yield nodes lazily
 *   - Min-heap               — MinHeap class replaces Python's heapq
 *   - Type aliases           — Node = number makes signatures readable
 */

export type Node   = number;
export type Weight = number;


// ──────────────────────────────────────────────────────────────────────────────
// Edge value object
// ──────────────────────────────────────────────────────────────────────────────

export class Edge {
  readonly weight: Weight;
  readonly src:    Node;
  readonly dst:    Node;

  constructor(weight: Weight, src: Node, dst: Node) {
    this.weight = weight;
    this.src    = src;
    this.dst    = dst;
  }
}


// ──────────────────────────────────────────────────────────────────────────────
// Min-heap (replaces Python's heapq)
// ──────────────────────────────────────────────────────────────────────────────

class MinHeap<T> {
  private _data: T[] = [];

  constructor(private readonly compare: (a: T, b: T) => number) {}

  push(item: T): void {
    this._data.push(item);
    this._bubbleUp(this._data.length - 1);
  }

  pop(): T {
    const top = this._data[0];
    const last = this._data.pop()!;
    if (this._data.length > 0) {
      this._data[0] = last;
      this._siftDown(0);
    }
    return top;
  }

  get size(): number { return this._data.length; }

  private _bubbleUp(i: number): void {
    while (i > 0) {
      const parent = Math.floor((i - 1) / 2);
      if (this.compare(this._data[i], this._data[parent]) < 0) {
        [this._data[i], this._data[parent]] = [this._data[parent], this._data[i]];
        i = parent;
      } else break;
    }
  }

  private _siftDown(i: number): void {
    const n = this._data.length;
    while (true) {
      let smallest = i;
      const l = 2 * i + 1, r = 2 * i + 2;
      if (l < n && this.compare(this._data[l], this._data[smallest]) < 0) smallest = l;
      if (r < n && this.compare(this._data[r], this._data[smallest]) < 0) smallest = r;
      if (smallest === i) break;
      [this._data[i], this._data[smallest]] = [this._data[smallest], this._data[i]];
      i = smallest;
    }
  }
}


// ──────────────────────────────────────────────────────────────────────────────
// Graph
// ──────────────────────────────────────────────────────────────────────────────

export class Graph {
  readonly directed: boolean;
  private _adj: Map<Node, Edge[]> = new Map();

  constructor(directed = true) {
    this.directed = directed;
  }

  static fromEdges(edges: [Node, Node, Weight][], directed = true): Graph {
    const g = new Graph(directed);
    for (const [src, dst, w] of edges) {
      g.addEdge(src, dst, w);
    }
    return g;
  }

  addEdge(src: Node, dst: Node, weight: Weight = 1.0): void {
    if (!this._adj.has(src)) this._adj.set(src, []);
    if (!this._adj.has(dst)) this._adj.set(dst, []);
    this._adj.get(src)!.push(new Edge(weight, src, dst));
    if (!this.directed) {
      this._adj.get(dst)!.push(new Edge(weight, dst, src));
    }
  }

  get nodes(): Set<Node> {
    const nodes = new Set<Node>();
    for (const [src, edges] of this._adj) {
      nodes.add(src);
      for (const e of edges) nodes.add(e.dst);
    }
    return nodes;
  }

  neighbors(node: Node): Edge[] {
    return this._adj.get(node) ?? [];
  }

  // ── BFS / DFS traversal generators ─────────────────────────────────────────

  *bfs(start: Node): Generator<Node, void, unknown> {
    const visited = new Set<Node>([start]);
    const queue: Node[] = [start];
    while (queue.length > 0) {
      const node = queue.shift()!;
      yield node;
      for (const edge of (this._adj.get(node) ?? [])) {
        if (!visited.has(edge.dst)) {
          visited.add(edge.dst);
          queue.push(edge.dst);
        }
      }
    }
  }

  *dfs(start: Node): Generator<Node, void, unknown> {
    const visited = new Set<Node>();
    const stack: Node[] = [start];
    while (stack.length > 0) {
      const node = stack.pop()!;
      if (visited.has(node)) continue;
      visited.add(node);
      yield node;
      const edges = this._adj.get(node) ?? [];
      for (let i = edges.length - 1; i >= 0; i--) {
        if (!visited.has(edges[i].dst)) {
          stack.push(edges[i].dst);
        }
      }
    }
  }

  *dfsRecursive(start: Node): Generator<Node, void, unknown> {
    const visited = new Set<Node>();

    function* _dfs(this: Graph, node: Node): Generator<Node, void, unknown> {
      visited.add(node);
      yield node;
      for (const edge of (this._adj.get(node) ?? [])) {
        if (!visited.has(edge.dst)) {
          yield* _dfs.call(this, edge.dst);
        }
      }
    }

    yield* _dfs.call(this, start);
  }

  // ── Shortest paths ──────────────────────────────────────────────────────────

  dijkstra(start: Node): Map<Node, Weight> {
    const dist = new Map<Node, Weight>([[start, 0.0]]);
    const heap = new MinHeap<[Weight, Node]>(([a], [b]) => a - b);
    heap.push([0.0, start]);

    while (heap.size > 0) {
      const [d, node] = heap.pop();
      if (d > (dist.get(node) ?? Infinity)) continue;
      for (const edge of (this._adj.get(node) ?? [])) {
        const newDist = d + edge.weight;
        if (newDist < (dist.get(edge.dst) ?? Infinity)) {
          dist.set(edge.dst, newDist);
          heap.push([newDist, edge.dst]);
        }
      }
    }

    return dist;
  }

  // ── Cycle detection ─────────────────────────────────────────────────────────

  hasCycle(): boolean {
    const WHITE = 0, GRAY = 1, BLACK = 2;
    const color = new Map<Node, number>();

    const _dfs = (node: Node): boolean => {
      color.set(node, GRAY);
      for (const edge of (this._adj.get(node) ?? [])) {
        if (color.get(edge.dst) === GRAY) return true;
        if ((color.get(edge.dst) ?? WHITE) === WHITE && _dfs(edge.dst)) return true;
      }
      color.set(node, BLACK);
      return false;
    };

    for (const n of this.nodes) {
      if ((color.get(n) ?? WHITE) === WHITE && _dfs(n)) return true;
    }
    return false;
  }

  // ── Topological sort ────────────────────────────────────────────────────────

  topologicalSort(): Node[] {
    const inDegree = new Map<Node, number>();
    for (const n of this.nodes) inDegree.set(n, 0);
    for (const [, edges] of this._adj) {
      for (const edge of edges) {
        inDegree.set(edge.dst, (inDegree.get(edge.dst) ?? 0) + 1);
      }
    }

    const queue: Node[] = [];
    for (const [n, deg] of inDegree) {
      if (deg === 0) queue.push(n);
    }

    const order: Node[] = [];
    while (queue.length > 0) {
      const node = queue.shift()!;
      order.push(node);
      for (const edge of (this._adj.get(node) ?? [])) {
        const newDeg = (inDegree.get(edge.dst) ?? 0) - 1;
        inDegree.set(edge.dst, newDeg);
        if (newDeg === 0) queue.push(edge.dst);
      }
    }

    return order.length === this.nodes.size ? order : [];
  }
}
