"use client";

import { useTreeStore } from "@/lib/store";
import type { TreeNode } from "@/lib/types";
import { memo, useState } from "react";
import { useStore } from "zustand";
import { useShallow } from "zustand/react/shallow";
import {
  DeleteDialog,
  DescriptionBlock,
  EditAddDialogs,
  NodeRow,
} from "./parts";
import { useDnd } from "./use-dnd";

/**
 * Composant récursif qui affiche un node et ses enfants dans l’arbre.
 * Chaque node peut être ouvert/fermé, déplacé (drag & drop), édité, ajouté ou supprimé.
 */
export const TreeNodeComponent = memo(function TreeNodeComponent({
  node,
  level,
}: {
  node: TreeNode;
  level: number;
}) {
  // Récupération sélective des actions depuis Zustand (avec comparaison shallow pour limiter les re-rendus)
  const { toggleNode, updateNode, deleteNode, addNode } = useStore(
    useTreeStore,
    useShallow((s) => ({
      toggleNode: s.toggleNode,
      updateNode: s.updateNode,
      deleteNode: s.deleteNode,
      addNode: s.addNode,
    }))
  );

  // États locaux pour ouvrir/fermer les modales
  const [editOpen, setEditOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [delOpen, setDelOpen] = useState(false);

  // Gestion du drag & drop (hook dédié)
  const dnd = useDnd(node.node_id);
  const dndHandlers = {
    onDragStart: dnd.onDragStart,
    onDragEnd: dnd.onDragEnd,
    onDragOver: dnd.onDragOver,
    onDragLeave: dnd.onDragLeave,
    onDrop: (e: React.DragEvent) => dnd.onDrop(e, node.node_id),
  };

  // Gestion des actions du node
  const handleToggle = () => toggleNode(node.node_id);
  const handleToggleTaskDone = () => {
    // Pour les tâches uniquement : bascule entre "Completed" et "Not Started"
    if (node.type !== "Task") return;
    const next = node.status === "Completed" ? "Not Started" : "Completed";
    updateNode(node.node_id, { status: next } as any);
  };
  const handleEdit = (data: any) => updateNode(node.node_id, data);
  const handleAddChild = (data: any) => addNode(data, node.node_id);
  const handleDelete = () => deleteNode(node.node_id);

  return (
    <>
      {/* Bloc principal du node */}
      <div className="select-none">
        <NodeRow
          node={node}
          level={level}
          isDragging={dnd.isDragging}
          isDragOver={dnd.isDragOver}
          dndHandlers={dndHandlers}
          onToggle={handleToggle}
          onToggleTaskDone={handleToggleTaskDone}
          onOpenEdit={() => setEditOpen(true)}
          onOpenAdd={() => setAddOpen(true)}
          onOpenDelete={() => setDelOpen(true)}
        />

        {/* Description sous le node */}
        <DescriptionBlock node={node} level={level} />

        {/* Rendu récursif des enfants */}
        {node.isExpanded &&
          node.children.map((child) => (
            <div
              key={child.node_id}
              className="mt-1 animate-in fade-in slide-in-from-top-1 duration-200"
            >
              <TreeNodeComponent node={child} level={level + 1} />
            </div>
          ))}
      </div>

      {/* Modales d’édition / ajout / suppression */}
      <EditAddDialogs
        editOpen={editOpen}
        setEditOpen={setEditOpen}
        addOpen={addOpen}
        setAddOpen={setAddOpen}
        node={node}
        onEdit={handleEdit}
        onAddChild={handleAddChild}
      />

      <DeleteDialog
        open={delOpen}
        onOpenChange={setDelOpen}
        onConfirm={handleDelete}
        nodeName={node.name}
      />
    </>
  );
});
