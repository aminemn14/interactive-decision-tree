export interface Node {
  node_id: number;
  name: string;
  type: "Feature" | "User Story" | "Task";
  status: string;
  description: string;
  start_date: string;
  end_date: string;
}

export interface Relationship {
  parent_id: number;
  child_id: number;
}

export interface TreeNode extends Node {
  children: TreeNode[];
  parent_id: number | null;
  isExpanded?: boolean;
}

export interface NodePosition {
  node_id: number;
  x: number;
  y: number;
}
