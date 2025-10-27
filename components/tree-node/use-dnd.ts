"use client";

import { useTreeStore } from "@/lib/store";
import { useState } from "react";
import { toast } from "sonner";

/**
 * Hook pour gérer le drag & drop d’un node dans l’arbre.
 * Retourne les états visuels (dragging / over) et les handlers d’événements.
 */
export function useDnd(nodeId: number) {
  // Action globale pour déplacer un node dans le store Zustand
  const moveNode = useTreeStore((s) => s.moveNode);

  // États locaux pour feedback visuel
  const [isDragging, setIsDragging] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);

  /** Démarre le drag */
  const onDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    setIsDragging(true);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(nodeId));
  };

  /** Fin du drag */
  const onDragEnd = () => setIsDragging(false);

  /** Surligne la cible possible pendant le drag */
  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  };

  /** Quitte la zone de drop */
  const onDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  };

  /** Dépose un node sur une cible */
  const onDrop = (e: React.DragEvent, targetId: number) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);

    const dragged = Number.parseInt(e.dataTransfer.getData("text/plain"));
    if (!Number.isFinite(dragged) || dragged === targetId) return;

    try {
      moveNode(dragged, targetId);
      toast.success("Node moved successfully");
    } catch {
      toast.error("Failed to move node: circular dependency detected");
    }
  };

  // Retourne les états et handlers à utiliser dans <TreeNodeComponent>
  return {
    isDragging,
    isDragOver,
    onDragStart,
    onDragEnd,
    onDragOver,
    onDragLeave,
    onDrop,
  };
}
