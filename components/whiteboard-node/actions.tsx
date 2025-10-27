"use client";

/**
 * Composant de menu contextuel pour chaque node du whiteboard.
 * - Affiche un bouton (⋮) visible au survol.
 * - Permet d’éditer, ajouter un enfant ou supprimer le node.
 */

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Edit, MoreVertical, Plus, Trash2 } from "lucide-react";

export function NodeActions({
  onEdit,
  onAddChild,
  onDelete,
}: {
  onEdit: () => void;
  onAddChild: () => void;
  onDelete: () => void;
}) {
  return (
    <DropdownMenu>
      {/* Bouton principal affiché au survol du node */}
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="node-actions h-8 w-8 opacity-0 transition-opacity group-hover:opacity-100"
          aria-label="Node actions"
        >
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>

      {/* Menu contextuel aligné à droite */}
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={onEdit}>
          <Edit className="mr-2 h-4 w-4" />
          Edit
        </DropdownMenuItem>

        <DropdownMenuItem onClick={onAddChild}>
          <Plus className="mr-2 h-4 w-4" />
          Add Child
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onClick={onDelete}
          className="text-red-400 focus:text-red-500"
        >
          <Trash2 className="mr-2 h-4 w-4 text-red-400" />
          Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
