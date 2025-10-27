"use client";

/**
 * TreeView
 * - Charge la démo si ?demo=1
 * - Affiche états: loading / error / vide / arbre
 * - Sélecteurs groupés avec useStore + useShallow pour éviter les re-render
 */

import { TreeNodeComponent } from "@/components/tree-node";
import { useTreeStore } from "@/lib/store";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";
import { useStore } from "zustand";
import { useShallow } from "zustand/react/shallow";

export function TreeView() {
  // Sélection atomique pour limiter les re-renders
  const { isLoading, error, filteredTree, loadData } = useStore(
    useTreeStore,
    useShallow((s) => ({
      isLoading: s.isLoading,
      error: s.error,
      filteredTree: s.filteredTree,
      loadData: s.loadData,
    }))
  );

  // Auto-demo: charge /public/*.csv si query ?demo=1
  useEffect(() => {
    if (typeof window === "undefined") return; // garde SSR
    const p = new URLSearchParams(window.location.search);
    if (p.get("demo") === "1") {
      loadData("/nodes.csv", "/relationships.csv");
    }
  }, [loadData]);

  // Loading
  if (isLoading) {
    return (
      <div className="flex h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  // Error
  if (error) {
    return (
      <div className="flex h-[50vh] items-center justify-center px-4">
        <div className="text-center">
          <p className="text-destructive">Error loading data</p>
          <p className="text-sm text-muted-foreground">{error}</p>
        </div>
      </div>
    );
  }

  // Vide
  if (filteredTree.length === 0) {
    return (
      <div className="flex h-[50vh] items-center justify-center px-4">
        <p className="text-muted-foreground">No data available</p>
      </div>
    );
  }

  // Arbre
  return (
    <div className="space-y-2 px-2 sm:px-0">
      {filteredTree.map((node) => (
        <TreeNodeComponent key={node.node_id} node={node} level={0} />
      ))}
    </div>
  );
}
