import {
  TreeNode, TreeIterator,
  bstInsert, bstFromList,
  inorder, preorder, postorder, levelOrder,
  Graph, Edge,
} from '../src/treesGraphs';

// ──────────────────────────────────────────────────────────────────────────────
// Tree tests
// ──────────────────────────────────────────────────────────────────────────────

function makeBst() {
  return bstFromList([5, 3, 7, 1, 4, 6, 8]);
}

describe('Tree traversals', () => {
  it('inorder yields sorted values from BST', () => {
    expect([...inorder(makeBst())]).toEqual([1, 3, 4, 5, 6, 7, 8]);
  });

  it('preorder yields root first', () => {
    const values = [...preorder(makeBst())];
    expect(values[0]).toBe(5);
  });

  it('postorder yields root last', () => {
    const values = [...postorder(makeBst())];
    expect(values[values.length - 1]).toBe(5);
  });

  it('levelOrder yields correct levels', () => {
    const levels = [...levelOrder(makeBst())];
    expect(levels[0]).toEqual([5]);
    expect(levels[1]).toEqual([3, 7]);
    expect([...levels[2]].sort((a, b) => a - b)).toEqual([1, 4, 6, 8]);
  });

  it('levelOrder on null returns empty', () => {
    expect([...levelOrder(null)]).toEqual([]);
  });
});

describe('TreeIterator', () => {
  it('inorder iteration', () => {
    const it = new TreeIterator(makeBst(), 'inorder');
    expect([...it]).toEqual([1, 3, 4, 5, 6, 7, 8]);
  });

  it('throws on invalid order', () => {
    expect(() => new TreeIterator(makeBst(), 'zigzag' as 'inorder')).toThrow();
  });

  it('is its own iterator (Symbol.iterator returns self)', () => {
    const it = new TreeIterator(makeBst());
    expect(it[Symbol.iterator]()).toBe(it);
  });
});

describe('TreeNode', () => {
  it('isLeaf works correctly', () => {
    const leaf = new TreeNode(42);
    expect(leaf.isLeaf()).toBe(true);
    const node = new TreeNode(1, new TreeNode(0));
    expect(node.isLeaf()).toBe(false);
  });

  it('no duplicate keys in BST', () => {
    const root = bstFromList([3, 3, 3]);
    expect([...inorder(root)]).toEqual([3]);
  });
});


// ──────────────────────────────────────────────────────────────────────────────
// Graph tests
// ──────────────────────────────────────────────────────────────────────────────

function makeDag() {
  return Graph.fromEdges([[0, 1, 1], [0, 2, 1], [1, 3, 1], [2, 3, 1]]);
}

describe('Graph BFS', () => {
  it('visits all nodes', () => {
    expect([...makeDag().bfs(0)].sort()).toEqual([0, 1, 2, 3]);
  });

  it('starts with start node', () => {
    expect([...makeDag().bfs(0)][0]).toBe(0);
  });
});

describe('Graph DFS', () => {
  it('visits all nodes (iterative)', () => {
    expect([...makeDag().dfs(0)].sort()).toEqual([0, 1, 2, 3]);
  });

  it('visits all nodes (recursive)', () => {
    expect([...makeDag().dfsRecursive(0)].sort()).toEqual([0, 1, 2, 3]);
  });
});

describe('Graph Dijkstra', () => {
  it('returns correct shortest distances', () => {
    const g = Graph.fromEdges([[0, 1, 1.0], [1, 2, 2.0], [0, 2, 5.0]]);
    const dist = g.dijkstra(0);
    expect(dist.get(0)).toBe(0.0);
    expect(dist.get(1)).toBe(1.0);
    expect(dist.get(2)).toBe(3.0); // 0→1→2 cheaper than 0→2
  });

  it('unreachable node absent from result', () => {
    const g = Graph.fromEdges([[0, 1, 1.0]]);
    expect(g.dijkstra(0).has(2)).toBe(false);
  });
});

describe('Graph cycle detection', () => {
  it('DAG has no cycle', () => {
    expect(makeDag().hasCycle()).toBe(false);
  });

  it('cycle detected', () => {
    const g = Graph.fromEdges([[0, 1, 1], [1, 2, 1], [2, 0, 1]]);
    expect(g.hasCycle()).toBe(true);
  });
});

describe('Graph topological sort', () => {
  it('returns valid topological order for DAG', () => {
    const order = makeDag().topologicalSort();
    expect(order.indexOf(0)).toBeLessThan(order.indexOf(1));
    expect(order.indexOf(0)).toBeLessThan(order.indexOf(2));
    expect(order.indexOf(1)).toBeLessThan(order.indexOf(3));
    expect(order.indexOf(2)).toBeLessThan(order.indexOf(3));
  });

  it('returns empty for cyclic graph', () => {
    const g = Graph.fromEdges([[0, 1, 1], [1, 0, 1]]);
    expect(g.topologicalSort()).toEqual([]);
  });
});

describe('Undirected graph', () => {
  it('BFS from either endpoint visits both nodes', () => {
    const g = Graph.fromEdges([[0, 1, 1.0]], false);
    expect([...g.bfs(0)].sort()).toEqual([0, 1]);
    expect([...g.bfs(1)].sort()).toEqual([0, 1]);
  });
});
