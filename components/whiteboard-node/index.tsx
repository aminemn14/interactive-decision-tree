"use client";

/** Composant node pour la vue whiteboard (React Flow).
 *  - Affiche le node + badges type/statut + dates + menu actions
 *  - Ouvre des dialogues d’édition / ajout enfant
 *  - Expose des handles (haut/bas) pour les arêtes
 */

import { Badge } from "@/components/ui/badge";
import { useTreeStore } from "@/lib/store";
import type { TreeNode } from "@/lib/types";
import {
  Handle,
  Position,
  type NodeProps,
  type Node as RFNode,
} from "@xyflow/react";
import { Calendar } from "lucide-react";
import { memo, useMemo, useState } from "react";
import { toast } from "sonner";
import { NodeDialog } from "../node-dialog";
import { NodeActions } from "./actions";
import { statusBadgeClass, typeBadgeClass } from "./helpers";

export type WBData = { nodeId: number };
type WBNode = RFNode<WBData>;

export const WhiteboardNode = memo(function WhiteboardNode({
  data,
}: NodeProps<WBNode>) {
  const nodeId = data.nodeId;

  /** Sélecteur mémorisé: récupère le node par id sans re-rendre tout le store */
  const node = useTreeStore(
    useMemo(
      () => (s) =>
        s.nodes.find((n) => n.node_id === nodeId) as TreeNode | undefined,
      [nodeId]
    )
  );

  /** Actions du store. Note: sans sélecteur => re-render sur tout changement de store.
   *  Optimisable: useStore + useShallow pour ne prendre que les fonctions. */
  const { updateNode, deleteNode, addNode } = useTreeStore();

  /** États locaux pour les modales */
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [addChildDialogOpen, setAddChildDialogOpen] = useState(false);

  if (!node) return null;

  /** Handlers mutations + toasts */
  const handleEdit = (updates: Partial<TreeNode>) => {
    updateNode(node.node_id, updates as any);
    toast.success("Node updated successfully");
  };

  const handleDelete = () => {
    deleteNode(node.node_id);
    toast.success("Node deleted successfully");
  };

  const handleAddChild = (payload: Partial<TreeNode>) => {
    addNode(payload as any, node.node_id);
    toast.success("Child node added successfully");
  };

  return (
    <>
      {/* Carte du node */}
      <div className="group relative min-h-[160px] min-w-[280px] rounded-lg border-2 border-border bg-card p-4 shadow-lg transition-all hover:shadow-xl will-change-transform">
        {/* Handle d’entrée pour les liens entrants */}
        <Handle type="target" position={Position.Top} />

        <div className="space-y-3">
          {/* En-tête: type + titre + menu d’actions */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 space-y-1">
              <Badge className={typeBadgeClass(node.type)} variant="secondary">
                {node.type}
              </Badge>
              <h3 className="text-balance font-semibold leading-tight text-foreground">
                {node.name}
              </h3>
            </div>

            <NodeActions
              onEdit={() => setEditDialogOpen(true)}
              onAddChild={() => setAddChildDialogOpen(true)}
              onDelete={handleDelete}
            />
          </div>

          {/* Statut */}
          <Badge
            className={`node-meta ${statusBadgeClass(node.status)}`}
            variant="outline"
          >
            {node.status}
          </Badge>

          {/* Description courte */}
          {node.description && (
            <p className="node-meta text-pretty text-sm text-muted-foreground line-clamp-2">
              {node.description}
            </p>
          )}

          {/* Dates */}
          {(node.start_date || node.end_date) && (
            <div className="node-meta flex items-center gap-2 text-xs text-muted-foreground">
              <Calendar className="h-3 w-3" />
              <span>
                {node.start_date} → {node.end_date}
              </span>
            </div>
          )}
        </div>

        {/* Handle de sortie pour les liens sortants */}
        <Handle type="source" position={Position.Bottom} />
      </div>

      {/* Dialogues d’édition / ajout */}
      <NodeDialog
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSubmit={handleEdit}
        initialData={node}
        title="Edit Node"
        description="Update node information"
      />
      <NodeDialog
        open={addChildDialogOpen}
        onOpenChange={setAddChildDialogOpen}
        onSubmit={handleAddChild}
        title="Add Child Node"
        description={`Add a child node to ${node.name}`}
      />
    </>
  );
});
