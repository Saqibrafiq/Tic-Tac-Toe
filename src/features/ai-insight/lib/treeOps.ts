import type { SearchTreeNode } from '@/domain/ai';

/** Returns a copy of the tree with the node `id` replaced (unchanged branches are shared). */
export function replaceNode(
  root: SearchTreeNode,
  id: string,
  replacement: SearchTreeNode,
): SearchTreeNode {
  if (root.id === id) return replacement;
  if (!id.startsWith(root.id)) return root;
  const children = root.children.map((child) => replaceNode(child, id, replacement));
  return children.some((child, index) => child !== root.children[index])
    ? { ...root, children }
    : root;
}

/** A node can be opened when it has children, or children that are not loaded yet. */
export function isExpandable(node: SearchTreeNode) {
  return node.children.length > 0 || node.truncated;
}

/**
 * The nodes to start collapsed: every opened branch off the principal variation. The best line is
 * shown in full and the alternatives one level deep, which keeps the first view readable.
 */
export function initiallyCollapsed(root: SearchTreeNode): Set<string> {
  const collapsed = new Set<string>();
  function visit(node: SearchTreeNode) {
    for (const child of node.children) {
      if (child.children.length === 0) continue;
      if (child.principal) visit(child);
      else collapsed.add(child.id);
    }
  }
  visit(root);
  return collapsed;
}
