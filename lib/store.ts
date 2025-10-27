import { create } from "zustand";
import {
  buildTree,
  findNodeById,
  validateNoCircularDependency,
} from "./tree-utils";
import type { Node, Relationship, TreeNode } from "./types";

interface TreeStore {
  nodes: Node[];
  relationships: Relationship[];
  tree: TreeNode[];
  filteredTree: TreeNode[];
  isLoading: boolean;
  error: string | null;
  sidebarOpen: boolean;
  filters: {
    types: Set<string>;
    statuses: Set<string>;
    searchQuery: string;
  };
  viewMode: "tree" | "whiteboard";
  nodePositions: Map<number, { x: number; y: number }>;
  expandedIds: Set<number>;

  loadData: (nodesUrl: string, relationshipsUrl: string) => Promise<void>;
  toggleNode: (nodeId: number) => void;
  addNode: (node: Omit<Node, "node_id">, parentId?: number) => void;
  updateNode: (nodeId: number, updates: Partial<Node>) => void;
  deleteNode: (nodeId: number) => void;
  moveNode: (nodeId: number, newParentId: number | null) => void;
  toggleSidebar: () => void;
  setFilters: (filters: Partial<TreeStore["filters"]>) => void;
  exportToCSV: () => void;
  setViewMode: (mode: "tree" | "whiteboard") => void;
  updateNodePosition: (nodeId: number, x: number, y: number) => void;
}

/* ------- helpers ------- */
const filterTree = (
  tree: TreeNode[],
  filters: TreeStore["filters"]
): TreeNode[] => {
  const filterNode = (node: TreeNode): TreeNode | null => {
    if (filters.types.size > 0 && !filters.types.has(node.type)) return null;
    if (filters.statuses.size > 0 && !filters.statuses.has(node.status))
      return null;
    if (
      filters.searchQuery &&
      !node.name.toLowerCase().includes(filters.searchQuery.toLowerCase()) &&
      !node.description
        .toLowerCase()
        .includes(filters.searchQuery.toLowerCase())
    ) {
      return null;
    }
    const children = node.children
      .map(filterNode)
      .filter((n): n is TreeNode => n !== null);
    return { ...node, children };
  };
  return tree.map(filterNode).filter((n): n is TreeNode => n !== null);
};

function applyExpanded(tree: TreeNode[], expanded: Set<number>) {
  const walk = (n: TreeNode) => {
    n.isExpanded = expanded.has(n.node_id);
    n.children.forEach(walk);
  };
  tree.forEach(walk);
}

/* ------- store ------- */
export const useTreeStore = create<TreeStore>((set, get) => ({
  nodes: [],
  relationships: [],
  tree: [],
  filteredTree: [],
  isLoading: false,
  error: null,
  sidebarOpen: true,
  filters: {
    types: new Set(),
    statuses: new Set(),
    searchQuery: "",
  },
  viewMode: "tree",
  nodePositions: new Map(),
  expandedIds: new Set<number>(),

  loadData: async (nodesUrl: string, relationshipsUrl: string) => {
    set({ isLoading: true, error: null });
    try {
      const [nodesRes, relationshipsRes] = await Promise.all([
        fetch(nodesUrl),
        fetch(relationshipsUrl),
      ]);
      if (!nodesRes.ok || !relationshipsRes.ok) {
        throw new Error("Failed to fetch data");
      }

      const nodes = parseNodesCSV(await nodesRes.text());
      const relationships = parseRelationshipsCSV(
        await relationshipsRes.text()
      );

      const tree = buildTree(nodes, relationships);
      const expandedIds = get().expandedIds;
      applyExpanded(tree, expandedIds);

      const filteredTree = filterTree(tree, get().filters);
      set({ nodes, relationships, tree, filteredTree, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : "Unknown error",
        isLoading: false,
      });
    }
  },

  toggleNode: (nodeId: number) => {
    const { tree, filters, expandedIds } = get();
    const node = findNodeById(tree, nodeId);
    if (!node) return;

    const next = new Set(expandedIds);
    if (node.isExpanded) next.delete(nodeId);
    else next.add(nodeId);

    node.isExpanded = !node.isExpanded; // feedback immédiat
    applyExpanded(tree, next);
    const filteredTree = filterTree([...tree], filters);
    set({ tree: [...tree], filteredTree, expandedIds: next });
  },

  addNode: (nodeData: Omit<Node, "node_id">, parentId?: number) => {
    const { nodes, relationships, filters, expandedIds } = get();

    const maxId = Math.max(...nodes.map((n) => n.node_id), 0);
    const newNode: Node = { ...nodeData, node_id: maxId + 1 };

    const updatedNodes = [...nodes, newNode];
    const updatedRelationships = [...relationships];

    let nextExpanded = new Set(expandedIds);
    if (parentId !== undefined) {
      updatedRelationships.push({
        parent_id: parentId,
        child_id: newNode.node_id,
      });
      nextExpanded.add(parentId); // garde le parent ouvert
    }

    const updatedTree = buildTree(updatedNodes, updatedRelationships);
    applyExpanded(updatedTree, nextExpanded);
    const filteredTree = filterTree(updatedTree, filters);

    set({
      nodes: updatedNodes,
      relationships: updatedRelationships,
      tree: updatedTree,
      filteredTree,
      expandedIds: nextExpanded,
    });
  },

  updateNode: (nodeId: number, updates: Partial<Node>) => {
    const { nodes, relationships, filters, expandedIds } = get();
    const updatedNodes = nodes.map((n) =>
      n.node_id === nodeId ? { ...n, ...updates } : n
    );
    const updatedTree = buildTree(updatedNodes, relationships);
    applyExpanded(updatedTree, expandedIds);
    const filteredTree = filterTree(updatedTree, filters);
    set({ nodes: updatedNodes, tree: updatedTree, filteredTree });
  },

  deleteNode: (nodeId: number) => {
    const { nodes, relationships, filters, expandedIds } = get();
    const updatedNodes = nodes.filter((n) => n.node_id !== nodeId);
    const updatedRelationships = relationships.filter(
      (r) => r.parent_id !== nodeId && r.child_id !== nodeId
    );

    const nextExpanded = new Set(expandedIds);
    nextExpanded.delete(nodeId);

    const updatedTree = buildTree(updatedNodes, updatedRelationships);
    applyExpanded(updatedTree, nextExpanded);
    const filteredTree = filterTree(updatedTree, filters);

    set({
      nodes: updatedNodes,
      relationships: updatedRelationships,
      tree: updatedTree,
      filteredTree,
      expandedIds: nextExpanded,
    });
  },

  moveNode: (nodeId: number, newParentId: number | null) => {
    const { nodes, relationships, tree, filters, expandedIds } = get();

    if (
      newParentId !== null &&
      !validateNoCircularDependency(nodeId, newParentId, tree)
    ) {
      console.error("Cannot move node: would create circular dependency");
      return;
    }

    const updatedRelationships = relationships.filter(
      (r) => r.child_id !== nodeId
    );
    if (newParentId !== null) {
      updatedRelationships.push({ parent_id: newParentId, child_id: nodeId });
    }

    const nextExpanded = new Set(expandedIds);
    if (newParentId !== null) nextExpanded.add(newParentId);

    const updatedTree = buildTree(nodes, updatedRelationships);
    applyExpanded(updatedTree, nextExpanded);
    const filteredTree = filterTree(updatedTree, filters);

    set({
      relationships: updatedRelationships,
      tree: updatedTree,
      filteredTree,
      expandedIds: nextExpanded,
    });
  },

  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),

  setFilters: (newFilters) => {
    set((state) => {
      const updatedFilters = { ...state.filters, ...newFilters };
      const filteredTree = filterTree(state.tree, updatedFilters);
      return { filters: updatedFilters, filteredTree };
    });
  },

  exportToCSV: () => {
    const { nodes, relationships } = get();

    const nodesCSV = [
      "node_id,name,type,status,description,start_date,end_date",
      ...nodes.map(
        (n) =>
          `${n.node_id},"${n.name}",${n.type},${n.status},"${n.description}",${n.start_date},${n.end_date}`
      ),
    ].join("\n");

    const relationshipsCSV = [
      "parent_id,child_id",
      ...relationships.map((r) => `${r.parent_id},${r.child_id}`),
    ].join("\n");

    downloadFile(nodesCSV, "nodes.csv");
    downloadFile(relationshipsCSV, "relationships.csv");
  },

  setViewMode: (mode) => set({ viewMode: mode }),

  updateNodePosition: (nodeId, x, y) => {
    const { nodePositions } = get();
    const prev = nodePositions.get(nodeId);
    if (prev && prev.x === x && prev.y === y) return;
    const next = new Map(nodePositions);
    next.set(nodeId, { x, y });
    set({ nodePositions: next });
  },
}));

/* ------- CSV parsing ------- */
function parseNodesCSV(csv: string): Node[] {
  const lines = csv.trim().split("\n");
  return lines.slice(1).map((line) => {
    const values = parseCSVLine(line);
    return {
      node_id: Number.parseInt(values[0]),
      name: values[1],
      type: values[2] as "Feature" | "User Story" | "Task",
      status: values[3],
      description: values[4],
      start_date: values[5],
      end_date: values[6],
    };
  });
}

function parseRelationshipsCSV(csv: string): Relationship[] {
  const lines = csv.trim().split("\n");
  return lines.slice(1).map((line) => {
    const values = parseCSVLine(line);
    return {
      parent_id: Number.parseInt(values[0]),
      child_id: Number.parseInt(values[1]),
    };
  });
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') inQuotes = !inQuotes;
    else if (char === "," && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

/* ------- download ------- */
function downloadFile(content: string, filename: string) {
  const blob = new Blob([content], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
