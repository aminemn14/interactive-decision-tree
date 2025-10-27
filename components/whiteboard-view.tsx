"use client";

import { WhiteboardNode, type WBData } from "@/components/whiteboard-node";
import { useTreeStore } from "@/lib/store";
import {
  Background,
  MarkerType,
  MiniMap,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Edge,
  type NodeTypes,
  type Node as RFNode,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { Maximize2, Minus, Plus } from "lucide-react";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NodeDialog } from "./node-dialog";

/* ===================== Types appli ===================== */
type AppNode = {
  node_id: number;
  type: "Feature" | "User Story" | "Task" | string;
  children?: AppNode[];
};

// Déclaration des types de nodes React Flow → notre composant custom
const nodeTypes = { custom: WhiteboardNode } satisfies NodeTypes;

/* ===================== Helpers d’auto-layout ===================== */
/** Identifiants et positions brutes */
type Id = number;
type Pos = { x: number; y: number };

/** Espacement et marge du layout */
const XGAP = 340;
const YGAP = 190;
const TOP_MARGIN = 60;

/** Construit les adjacences parent/enfants et l’inverse */
function buildAdjacency(rels: { parent_id: Id; child_id: Id }[]) {
  const children = new Map<Id, Id[]>();
  const parents = new Map<Id, Id[]>();
  for (const r of rels) {
    if (!children.has(r.parent_id)) children.set(r.parent_id, []);
    children.get(r.parent_id)!.push(r.child_id);
    if (!parents.has(r.child_id)) parents.set(r.child_id, []);
    parents.get(r.child_id)!.push(r.parent_id);
  }
  return { children, parents };
}

/** Détecte les racines = nodes qui n’apparaissent jamais comme enfant */
function findRoots(nodes: { node_id: Id }[], parents: Map<Id, Id[]>) {
  const ids = new Set(nodes.map((n) => n.node_id));
  const nonRoots = new Set<Id>();
  for (const [child, ps] of parents) if (ps.length) nonRoots.add(child);
  const roots: Id[] = [];
  for (const id of ids) if (!nonRoots.has(id)) roots.push(id);
  return roots;
}

/** BFS pour calculer la profondeur de chaque node depuis les racines */
function computeDepths(roots: Id[], children: Map<Id, Id[]>) {
  const depth = new Map<Id, number>();
  const q: Id[] = [];
  for (const r of roots) {
    depth.set(r, 0);
    q.push(r);
  }
  while (q.length) {
    const cur = q.shift()!;
    const d = depth.get(cur)!;
    for (const c of children.get(cur) ?? []) {
      if (!depth.has(c) || d + 1 < depth.get(c)!) {
        depth.set(c, d + 1);
        q.push(c);
      }
    }
  }
  return depth;
}

/**
 * Place les nodes en colonnes par profondeur.
 * 1) colonnes X par profondeur
 * 2) Y vertical espacé
 * 3) réalignement vertical des parents sur la médiane des enfants
 * 4) résolution des collisions verticales à YGAP mini
 */
function layoutByDepth(
  nodes: { node_id: Id }[],
  rels: { parent_id: Id; child_id: Id }[]
): Map<Id, Pos> {
  const { children, parents } = buildAdjacency(rels);
  const roots = findRoots(nodes, parents);
  const depth = computeDepths(roots, children);

  // bucket des nodes par profondeur
  const byDepth = new Map<number, Id[]>();
  for (const n of nodes) {
    const d = depth.get(n.node_id) ?? 0;
    if (!byDepth.has(d)) byDepth.set(d, []);
    byDepth.get(d)!.push(n.node_id);
  }
  for (const arr of byDepth.values()) arr.sort((a, b) => a - b);

  // placement initial par colonnes
  const pos = new Map<Id, Pos>();
  for (const [d, arr] of [...byDepth.entries()].sort((a, b) => a[0] - b[0])) {
    let y = TOP_MARGIN;
    for (const id of arr) {
      pos.set(id, { x: d * XGAP, y });
      y += YGAP;
    }
  }

  // réalignement des parents sur la médiane Y de leurs enfants
  const maxDepth = Math.max(...[...byDepth.keys(), 0]);
  for (let d = maxDepth - 1; d >= 0; d--) {
    for (const pid of byDepth.get(d) ?? []) {
      const ch = children.get(pid) ?? [];
      if (!ch.length) continue;
      const ys = ch
        .map((id) => pos.get(id)?.y)
        .filter((v): v is number => typeof v === "number")
        .sort((a, b) => a - b);
      if (!ys.length) continue;
      const median = ys[Math.floor(ys.length / 2)];
      const p = pos.get(pid)!;
      pos.set(pid, { x: p.x, y: median });
    }
  }

  // évite les chevauchements dans une même colonne
  for (let d = 0; d <= maxDepth; d++) {
    const ids = (byDepth.get(d) ?? [])
      .slice()
      .sort((a, b) => pos.get(a)!.y - pos.get(b)!.y);
    for (let i = 1; i < ids.length; i++) {
      const prev = pos.get(ids[i - 1])!;
      const cur = pos.get(ids[i])!;
      if (cur.y - prev.y < YGAP)
        pos.set(ids[i], { x: cur.x, y: prev.y + YGAP });
    }
  }

  return pos;
}
/* =================== Fin auto-layout helpers =================== */

function WhiteboardViewInner() {
  const { resolvedTheme } = useTheme();

  /* Hydratation côté client + filtre bruit ResizeObserver dans la console */
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  useEffect(() => {
    const orig = console.error;
    console.error = (...a: any[]) => {
      if (typeof a[0] === "string" && a[0].includes("ResizeObserver loop"))
        return;
      orig(...a);
    };
    return () => {
      console.error = orig;
    };
  }, []);

  /* Sélecteurs store */
  const filteredTree = useTreeStore((s) => s.filteredTree as AppNode[]);
  const relationships = useTreeStore(
    (s) => s.relationships as { parent_id: number; child_id: number }[]
  );
  const nodePositions = useTreeStore(
    (s) => s.nodePositions as Map<number, { x: number; y: number }>
  );
  const updateNodePosition = useTreeStore((s) => s.updateNodePosition);
  const nodesFromStore = useTreeStore((s) => s.nodes as AppNode[]);
  const addNode = useTreeStore((s) => s.addNode);

  /* API React Flow */
  const { zoomIn, zoomOut, fitView, screenToFlowPosition } = useReactFlow<
    RFNode<WBData>,
    Edge
  >();
  const hasInitialized = useRef(false);

  /* Map rapide type par id pour colorer les arêtes et le MiniMap */
  const typeById = useMemo(() => {
    const m = new Map<number, string>();
    for (const n of nodesFromStore) m.set(n.node_id, n.type);
    return m;
  }, [nodesFromStore]);

  /**
   * Construit la liste initiale des nodes React Flow:
   * - position sauvegardée si dispo, sinon position auto layout
   * - parcourt la partie filtrée de l’arbre
   */
  const initialNodes: RFNode<WBData>[] = useMemo(() => {
    const auto = layoutByDepth(nodesFromStore, relationships);

    const out: RFNode<WBData>[] = [];
    const stack = [...filteredTree];
    while (stack.length) {
      const n = stack.pop()!;
      const saved = nodePositions.get(n.node_id);
      const fallback = auto.get(n.node_id) ?? { x: 0, y: 0 };
      const position = saved ?? fallback;
      out.push({
        id: String(n.node_id),
        type: "custom",
        position,
        data: { nodeId: n.node_id },
        draggable: true,
      });
      // empile les enfants (parcours profondeur) — typing compact
      for (let i = (n.children?.length ?? 0) - 1; i >= 0; i--) {
        // @ts-expect-error tree typing compacte
        stack.push(n.children[i]);
      }
    }
    return out;
  }, [filteredTree, nodesFromStore, relationships, nodePositions]);

  /**
   * Construit les arêtes:
   * - uniquement si source et cible appartiennent aux nodes visibles
   * - style dépend du thème et du type parent→enfant
   */
  const initialEdges: Edge[] = useMemo(() => {
    const idSet = new Set(initialNodes.map((n) => n.id));
    const isDark = resolvedTheme === "dark";
    const strokeBase = isDark ? "#FFFFFF" : "#000000";

    return relationships
      .filter(
        (r) => idSet.has(String(r.parent_id)) && idSet.has(String(r.child_id))
      )
      .map((r) => {
        const src = typeById.get(r.parent_id);
        const tgt = typeById.get(r.child_id);
        const dash = src === "User Story" && tgt === "Task" ? "6 4" : undefined;

        return {
          id: `${r.parent_id}-${r.child_id}`,
          source: String(r.parent_id),
          target: String(r.child_id),
          type: "smoothstep",
          animated: false,
          style: {
            stroke: strokeBase,
            strokeWidth: 2.2,
            strokeDasharray: dash,
            opacity: 1,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 14,
            height: 14,
            color: strokeBase,
          },
        };
      });
  }, [relationships, initialNodes, typeById, resolvedTheme]);

  /* State contrôlé par React Flow */
  const [flowNodes, setNodes, onNodesChange] =
    useNodesState<RFNode<WBData>>(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  /* Sync contraintes → RF */
  useEffect(() => setNodes(initialNodes), [initialNodes, setNodes]);
  useEffect(() => setEdges(initialEdges), [initialEdges, setEdges]);

  /**
   * Sauvegarde lazy des positions auto pour les nodes qui n’en avaient pas
   * au premier rendu après montage.
   */
  useEffect(() => {
    if (!mounted) return;
    const missing = initialNodes.filter(
      (n) => !nodePositions.has(Number(n.id))
    );
    if (!missing.length) return;
    const merged = new Map(nodePositions);
    for (const n of missing)
      merged.set(Number(n.id), { x: n.position.x, y: n.position.y });
    useTreeStore.setState({ nodePositions: merged });
  }, [mounted, initialNodes, nodePositions]);

  /** Premier fitView après hydratation et présence de nodes */
  useEffect(() => {
    if (!mounted) return;
    if (flowNodes.length > 0 && !hasInitialized.current) {
      hasInitialized.current = true;
      requestAnimationFrame(() => {
        setTimeout(() => {
          fitView({ padding: 0.2, minZoom: 0.1, maxZoom: 1.5, duration: 300 });
        }, 100);
      });
    }
  }, [mounted, flowNodes.length, fitView]);

  /** Persist la position lors d’un drag terminé */
  const onNodeDragStop = useCallback(
    (_e: any, node: RFNode<WBData>) => {
      updateNodePosition(Number(node.id), node.position.x, node.position.y);
    },
    [updateNodePosition]
  );

  /* ====== Menu contextuel + dialog d’ajout ====== */
  const [ctx, setCtx] = useState<{
    open: boolean;
    screen: { x: number; y: number };
    flow: { x: number; y: number };
  } | null>(null);

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [pendingPos, setPendingPos] = useState<{ x: number; y: number } | null>(
    null
  );

  // Ouvre un menu contextuel en convertissant la position écran → coords Flow
  const openCtx = useCallback(
    (event: React.MouseEvent | MouseEvent) => {
      const e = event as MouseEvent & { preventDefault?: () => void };
      e.preventDefault?.();
      const screen = { x: (e as any).clientX, y: (e as any).clientY };
      const flow = screenToFlowPosition(screen);
      setCtx({ open: true, screen, flow });
    },
    [screenToFlowPosition]
  );

  const closeCtx = useCallback(() => setCtx(null), []);

  // Prépare un ajout de node à la position choisie
  const handleAddHereClick = useCallback(() => {
    if (!ctx) return;
    setPendingPos(ctx.flow);
    setCtx(null);
    setAddDialogOpen(true);
  }, [ctx]);

  // Création d’un node, positionné à pendingPos si définie
  const handleCreate = useCallback(
    (payload: any) => {
      const nextId =
        Math.max(0, ...useTreeStore.getState().nodes.map((n) => n.node_id)) + 1;

      // Valeurs par défaut minimales
      const data = { type: "Feature", status: "in progress", ...payload };

      addNode(data);
      if (pendingPos) updateNodePosition(nextId, pendingPos.x, pendingPos.y);
      setPendingPos(null);
    },
    [addNode, pendingPos, updateNodePosition]
  );
  /* =============================================== */

  return (
    <div className="h-full w-full">
      {!mounted ? null : (
        <>
          <ReactFlow
            nodes={flowNodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onNodeDragStop={onNodeDragStop}
            nodeTypes={nodeTypes}
            minZoom={0.05}
            maxZoom={2}
            defaultEdgeOptions={{ type: "smoothstep", animated: false }}
            nodesDraggable
            nodesConnectable={false}
            elementsSelectable
            selectionOnDrag={false}
            snapToGrid
            snapGrid={[8, 8]}
            onlyRenderVisibleElements
            panOnScroll
            translateExtent={[
              [-50000, -50000],
              [50000, 50000],
            ]}
            zoomOnScroll
            zoomOnPinch
            elevateNodesOnSelect={false}
            preventScrolling
            proOptions={{ hideAttribution: true }}
            onPaneContextMenu={openCtx}
            onPaneClick={closeCtx}
          >
            {/* Fond quadrillé léger */}
            <Background
              gap={16}
              size={1}
              color="hsl(var(--muted-foreground) / 0.1)"
            />

            {/* Panneau de contrôle zoom/fit */}
            <Panel
              position="bottom-left"
              style={{
                display: "flex",
                gap: 6,
                padding: 8,
                background: "var(--card)",
                border: "1px solid hsl(var(--border))",
                borderRadius: 12,
                boxShadow: "0 0 10px hsl(var(--background) / 0.35)",
                color: "var(--foreground)",
              }}
            >
              <button
                onClick={() => zoomIn({ duration: 200 })}
                title="Zoom in"
                style={{
                  background: "transparent",
                  border: "none",
                  padding: 8,
                  borderRadius: 8,
                  color: "var(--foreground)",
                  cursor: "pointer",
                }}
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                onClick={() => zoomOut({ duration: 200 })}
                title="Zoom out"
                style={{
                  background: "transparent",
                  border: "none",
                  padding: 8,
                  borderRadius: 8,
                  color: "var(--foreground)",
                  cursor: "pointer",
                }}
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                onClick={() => fitView({ padding: 0.2, duration: 250 })}
                title="Fit view"
                style={{
                  background: "transparent",
                  border: "none",
                  padding: 8,
                  borderRadius: 8,
                  color: "var(--foreground)",
                  cursor: "pointer",
                }}
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </Panel>

            {/* MiniMap conditionnelle pour éviter le coût sur gros graphes */}
            {flowNodes.length <= 400 && (
              <MiniMap
                ariaLabel="Whiteboard preview"
                bgColor="var(--card)"
                maskColor="color-mix(in oklch, var(--background) 98%, transparent)"
                maskStrokeColor="var(--border)"
                maskStrokeWidth={1.5}
                nodeColor={(n) => {
                  const t = typeById.get(Number(n.id));
                  const dark = resolvedTheme === "dark";
                  if (dark) return "white";
                  if (t === "Feature") return "hsl(var(--primary))";
                  if (t === "User Story") return "hsl(var(--accent))";
                  return "hsl(var(--muted))";
                }}
                nodeStrokeColor="transparent"
                nodeBorderRadius={5}
                nodeStrokeWidth={2}
                offsetScale={6}
                pannable
                zoomable
                style={{
                  backgroundColor: "var(--card)",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "12px",
                  overflow: "hidden",
                  clipPath: "inset(0 round 12px)",
                  WebkitMaskImage: "-webkit-radial-gradient(white, black)",
                  boxShadow: "0 0 12px hsl(var(--background) / 0.4)",
                }}
              />
            )}
          </ReactFlow>

          {/* Backdrop pour fermer le menu au clic extérieur */}
          {ctx?.open && (
            <div
              onClick={closeCtx}
              onContextMenu={(e) => {
                e.preventDefault();
                closeCtx();
              }}
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 999,
                background: "transparent",
              }}
            />
          )}

          {/* Menu contextuel (clic droit sur le canevas) */}
          {ctx?.open && (
            <div
              role="menu"
              style={{
                position: "fixed",
                top: ctx.screen.y,
                left: ctx.screen.x,
                zIndex: 1000,
              }}
              className="rounded-md border border-border bg-popover shadow-md"
              onClick={(e) => e.stopPropagation()}
              onContextMenu={(e) => e.preventDefault()}
            >
              <button
                className="block w-full px-3 py-2 text-left text-sm hover:bg-muted"
                onClick={handleAddHereClick}
              >
                Add a Node
              </button>
            </div>
          )}

          {/* Dialog d’ajout, réutilise le même composant que la sidebar */}
          <NodeDialog
            open={addDialogOpen}
            onOpenChange={setAddDialogOpen}
            onSubmit={handleCreate}
            title="Add Feature"
            description="Create a new feature at the chosen position"
          />
        </>
      )}
    </div>
  );
}

/** Provider React Flow au niveau du composant exporté */
export function WhiteboardView() {
  return (
    <ReactFlowProvider>
      <WhiteboardViewInner />
    </ReactFlowProvider>
  );
}
