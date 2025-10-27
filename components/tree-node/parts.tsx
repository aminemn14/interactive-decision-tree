"use client";

import { NodeDialog } from "@/components/node-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { TreeNode } from "@/lib/types";
import { cn } from "@/lib/utils";
import {
  ChevronRight,
  Circle,
  Edit,
  GripVertical,
  MoreVertical,
  Plus,
  Trash,
} from "lucide-react";
import { useMemo } from "react";
import { statusColors, typeIcons } from "./constants";

/**
 * Ligne principale d’un node (drag, expand, actions).
 * Ne gère pas l’état global. Reçoit uniquement des callbacks.
 */
export function NodeRow({
  node,
  level,
  isDragging,
  isDragOver,
  dndHandlers,
  onToggle,
  onToggleTaskDone,
  onOpenEdit,
  onOpenAdd,
  onOpenDelete,
}: {
  node: TreeNode;
  level: number;
  isDragging: boolean;
  isDragOver: boolean;
  dndHandlers: {
    onDragStart: (e: React.DragEvent) => void;
    onDragEnd: () => void;
    onDragOver: (e: React.DragEvent) => void;
    onDragLeave: (e: React.DragEvent) => void;
    onDrop: (e: React.DragEvent) => void;
  };
  onToggle: () => void;
  onToggleTaskDone: () => void;
  onOpenEdit: () => void;
  onOpenAdd: () => void;
  onOpenDelete: () => void;
}) {
  const hasChildren = node.children.length > 0;
  const Icon = typeIcons[node.type as keyof typeof typeIcons] ?? typeIcons.Task;

  // Indentation progressive, plafonnée pour éviter des largeurs négatives
  const indentPx = useMemo(() => Math.min(level * 14, 14 * 6), [level]);

  return (
    <div
      draggable
      {...dndHandlers}
      className={cn(
        "group flex items-center gap-1.5 rounded-lg border border-border bg-card px-2 py-1.5 sm:px-3 sm:py-2.5",
        "whitespace-nowrap overflow-hidden cursor-move hover:bg-accent/50 hover:shadow-md transition-all",
        isDragging && "scale-95 opacity-50",
        isDragOver && "scale-105 border-primary bg-primary/10 shadow-lg"
      )}
      style={{
        marginLeft: `${indentPx}px`,
        width: `calc(100% - ${indentPx}px)`,
      }}
    >
      {/* Poignée drag */}
      <div className="shrink-0 cursor-grab active:cursor-grabbing">
        <GripVertical className="h-4 w-4 text-muted-foreground group-hover:text-foreground" />
      </div>

      {/* Expand/Collapse */}
      {hasChildren ? (
        <Button
          variant="ghost"
          size="icon"
          className="h-5 w-5 shrink-0 p-0"
          onClick={(e) => {
            e.stopPropagation();
            onToggle();
          }}
          aria-label={node.isExpanded ? "Collapse" : "Expand"}
        >
          <ChevronRight
            className={cn(
              "h-3.5 w-3.5 transition-transform",
              node.isExpanded && "rotate-90"
            )}
          />
        </Button>
      ) : (
        <div className="h-5 w-5 shrink-0" aria-hidden />
      )}

      {/* Icône type ou toggle done pour Task */}
      {node.type === "Task" ? (
        <button
          type="button"
          className={cn(
            "inline-flex h-5 w-5 items-center justify-center rounded-full p-0",
            node.status === "Completed"
              ? "text-green-500"
              : "text-muted-foreground"
          )}
          aria-label={
            node.status === "Completed"
              ? "Mark as not started"
              : "Mark as completed"
          }
          onClick={(e) => {
            e.stopPropagation();
            onToggleTaskDone();
          }}
        >
          <Circle
            className={cn(
              "h-3.5 w-3.5",
              node.status === "Completed" && "fill-current"
            )}
          />
        </button>
      ) : (
        <Icon className="h-3.5 w-3.5 shrink-0 text-muted-foreground group-hover:text-foreground" />
      )}

      {/* Titre + badges */}
      <div
        className="min-w-0 flex-1 truncate"
        onClick={() => hasChildren && onToggle()}
        role={hasChildren ? "button" : undefined}
        aria-expanded={hasChildren ? node.isExpanded : undefined}
      >
        <span className="mr-2 hidden font-mono text-[10px] text-muted-foreground sm:inline">
          #{node.node_id}
        </span>
        <span className="mr-2 truncate align-middle font-medium text-foreground">
          {node.name}
        </span>
        <Badge
          variant="outline"
          className={cn(
            "mr-1 hidden align-middle text-[10px] sm:inline-flex",
            statusColors[node.status] || statusColors["Not Started"]
          )}
        >
          {node.status}
        </Badge>
        <Badge
          variant="secondary"
          className="hidden align-middle text-[10px] sm:inline-flex"
        >
          {node.type}
        </Badge>
      </div>

      {/* Dates */}
      <div className="hidden items-center gap-2 text-xs text-muted-foreground sm:flex">
        {node.start_date && (
          <span className="max-w-48 truncate">{node.start_date}</span>
        )}
        {(node.start_date || node.end_date) && <span>→</span>}
        {node.end_date && (
          <span className="max-w-48 truncate">{node.end_date}</span>
        )}
      </div>

      {/* Menu d’actions contextuelles */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100"
            onClick={(e) => e.stopPropagation()}
            aria-label="Open actions"
          >
            <MoreVertical className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onOpenEdit}>
            <Edit className="mr-2 h-4 w-4" /> Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={onOpenAdd}>
            <Plus className="mr-2 h-4 w-4" /> Add Child
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={onOpenDelete} className="text-red-400">
            <Trash className="mr-2 h-4 w-4 text-red-400" /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

/**
 * Bloc description sous la ligne du node.
 * S’aligne avec l’indentation enfant.
 */
export function DescriptionBlock({
  node,
  level,
}: {
  node: TreeNode;
  level: number;
}) {
  const indent = Math.min((level + 1) * 14, 14 * 6);
  if (!node.isExpanded || !node.description) return null;
  return (
    <div
      className="mt-1 rounded-lg border border-border bg-muted/30 p-3 text-sm text-muted-foreground animate-in fade-in slide-in-from-top-2 duration-200"
      style={{ marginLeft: `${indent}px`, width: `calc(100% - ${indent}px)` }}
    >
      {node.description}
    </div>
  );
}

/**
 * Boîte de dialogue de suppression.
 * Déclenchée depuis le menu d’actions du node.
 */
export function DeleteDialog({
  open,
  onOpenChange,
  onConfirm,
  nodeName,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onConfirm: () => void;
  nodeName: string;
}) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Node</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete "{nodeName}"? This will also remove
            all its relationships. This action cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            className="bg-destructive text-white hover:bg-destructive/90"
            onClick={onConfirm}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/**
 * Conteneur des deux dialogs (Edit / Add Child).
 * Centralise la config et évite de répéter dans le composant parent.
 */
export function EditAddDialogs({
  editOpen,
  setEditOpen,
  addOpen,
  setAddOpen,
  node,
  onEdit,
  onAddChild,
}: {
  editOpen: boolean;
  setEditOpen: (v: boolean) => void;
  addOpen: boolean;
  setAddOpen: (v: boolean) => void;
  node: TreeNode;
  onEdit: (data: any) => void;
  onAddChild: (data: any) => void;
}) {
  return (
    <>
      <NodeDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        onSubmit={onEdit}
        initialData={node}
        title="Edit Node"
        description="Update the node details below"
      />
      <NodeDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        onSubmit={onAddChild}
        title="Add Child Node"
        description={`Add a new child node under ${node.name}`}
      />
    </>
  );
}
