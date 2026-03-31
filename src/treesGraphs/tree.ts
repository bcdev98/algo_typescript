/**
 * Binary Tree
 *
 * Design patterns
 * ───────────────
 *   Composite  — TreeNode<T> is both a leaf (both children null) and a composite
 *                (internal node with 1–2 children).
 *   Iterator   — TreeIterator wraps a traversal generator and implements the
 *                iterator protocol (Symbol.iterator + next()) so trees are
 *                for-of loopable.
 *
 * TypeScript features
 * ───────────────────
 *   - Generics            — TreeNode<T> supports any value type
 *   - Generator functions — inorder / preorder / postorder / levelOrder use yield*
 *   - Symbol.iterator     — makes TreeIterator iterable
 *   - Null for absent     — TypeScript null vs undefined distinction
 */


// ──────────────────────────────────────────────────────────────────────────────
// Composite node
// ──────────────────────────────────────────────────────────────────────────────

export class TreeNode<T> {
  value: T;
  left:  TreeNode<T> | null;
  right: TreeNode<T> | null;

  constructor(value: T, left: TreeNode<T> | null = null, right: TreeNode<T> | null = null) {
    this.value = value;
    this.left  = left;
    this.right = right;
  }

  isLeaf(): boolean {
    return this.left === null && this.right === null;
  }

  toString(): string {
    const parts = [String(this.value)];
    if (this.left)  parts.push(`L=${this.left.value}`);
    if (this.right) parts.push(`R=${this.right.value}`);
    return `TreeNode(${parts.join(', ')})`;
  }
}


// ──────────────────────────────────────────────────────────────────────────────
// Traversal generators
// ──────────────────────────────────────────────────────────────────────────────

export function* inorder<T>(node: TreeNode<T> | null): Generator<T, void, unknown> {
  if (node === null) return;
  yield* inorder(node.left);
  yield node.value;
  yield* inorder(node.right);
}

export function* preorder<T>(node: TreeNode<T> | null): Generator<T, void, unknown> {
  if (node === null) return;
  yield node.value;
  yield* preorder(node.left);
  yield* preorder(node.right);
}

export function* postorder<T>(node: TreeNode<T> | null): Generator<T, void, unknown> {
  if (node === null) return;
  yield* postorder(node.left);
  yield* postorder(node.right);
  yield node.value;
}

export function* levelOrder<T>(root: TreeNode<T> | null): Generator<T[], void, unknown> {
  if (root === null) return;
  const queue: TreeNode<T>[] = [root];
  while (queue.length > 0) {
    const levelSize = queue.length;
    const level: T[] = [];
    for (let i = 0; i < levelSize; i++) {
      const node = queue.shift()!;
      level.push(node.value);
      if (node.left)  queue.push(node.left);
      if (node.right) queue.push(node.right);
    }
    yield level;
  }
}


// ──────────────────────────────────────────────────────────────────────────────
// Iterator pattern wrapper
// ──────────────────────────────────────────────────────────────────────────────

type TraversalOrder = 'inorder' | 'preorder' | 'postorder';

export class TreeIterator<T> implements Iterator<T>, Iterable<T> {
  private _gen: Generator<T, void, unknown>;

  private static readonly ORDERS: Record<
    TraversalOrder,
    <T>(node: TreeNode<T> | null) => Generator<T, void, unknown>
  > = {
    inorder,
    preorder,
    postorder,
  };

  constructor(root: TreeNode<T> | null, order: TraversalOrder = 'inorder') {
    if (!(order in TreeIterator.ORDERS)) {
      throw new Error(`order must be one of: ${Object.keys(TreeIterator.ORDERS).join(', ')}`);
    }
    this._gen = (TreeIterator.ORDERS[order] as (node: TreeNode<T> | null) => Generator<T, void, unknown>)(root);
  }

  next(): IteratorResult<T> {
    return this._gen.next();
  }

  [Symbol.iterator](): this {
    return this;
  }
}


// ──────────────────────────────────────────────────────────────────────────────
// BST helpers
// ──────────────────────────────────────────────────────────────────────────────

export function bstInsert<T>(root: TreeNode<T> | null, value: T): TreeNode<T> {
  if (root === null) return new TreeNode(value);
  if (value < root.value)      root.left  = bstInsert(root.left,  value);
  else if (value > root.value) root.right = bstInsert(root.right, value);
  return root;
}

export function bstFromList<T>(values: T[]): TreeNode<T> | null {
  let root: TreeNode<T> | null = null;
  for (const v of values) {
    root = bstInsert(root, v);
  }
  return root;
}
