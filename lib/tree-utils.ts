import type { Node, Relationship, TreeNode } from "./types";

export function buildTree(
  nodes: Node[],
  relationships: Relationship[]
): TreeNode[] {
  // Create a map of node_id to TreeNode
  const nodeMap = new Map<number, TreeNode>();

  // Initialize all nodes
  nodes.forEach((node) => {
    nodeMap.set(node.node_id, {
      ...node,
      children: [],
      parent_id: null,
      isExpanded: false,
    });
  });

  // Build parent-child relationships
  relationships.forEach((rel) => {
    const parent = nodeMap.get(rel.parent_id);
    const child = nodeMap.get(rel.child_id);

    if (parent && child) {
      parent.children.push(child);
      child.parent_id = rel.parent_id;
    }
  });

  // Find root nodes (nodes without parents)
  const rootNodes: TreeNode[] = [];
  nodeMap.forEach((node) => {
    if (node.parent_id === null) {
      rootNodes.push(node);
    }
  });

  return rootNodes;
}

export function findNodeById(
  tree: TreeNode[],
  nodeId: number
): TreeNode | null {
  for (const node of tree) {
    if (node.node_id === nodeId) {
      return node;
    }
    const found = findNodeById(node.children, nodeId);
    if (found) return found;
  }
  return null;
}

export function validateNoCircularDependency(
  nodeId: number,
  newParentId: number,
  tree: TreeNode[]
): boolean {
  // Check if newParentId is a descendant of nodeId
  const node = findNodeById(tree, nodeId);
  if (!node) return true;

  const isDescendant = (current: TreeNode, targetId: number): boolean => {
    if (current.node_id === targetId) return true;
    return current.children.some((child) => isDescendant(child, targetId));
  };

  return !isDescendant(node, newParentId);
}

export function flattenTree(tree: TreeNode[]): TreeNode[] {
  const result: TreeNode[] = [];

  const traverse = (nodes: TreeNode[]) => {
    nodes.forEach((node) => {
      result.push(node);
      if (node.children.length > 0) {
        traverse(node.children);
      }
    });
  };

  traverse(tree);
  return result;
}
