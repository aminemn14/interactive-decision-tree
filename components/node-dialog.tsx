"use client";

/**
 * NodeDialog
 * ---
 * Composant modal réutilisable pour :
 * - Créer un nouveau node (Add Child Node)
 * - Modifier un node existant (Edit Node)
 *
 * Fonctionnalités :
 * - Validation du formulaire avec Zod.
 * - Gestion des états et erreurs via react-hook-form.
 * - Préremplissage des valeurs si un node initial est fourni.
 * - Interface accessible et cohérente avec le design system shadcn/ui.
 */

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { Node } from "@/lib/types";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";

/* ---------- Schéma de validation ---------- */
const nodeSchema = z.object({
  name: z.string().min(1, "Name is required"),
  type: z.enum(["Feature", "User Story", "Task"]),
  status: z.string().min(1, "Status is required"),
  description: z.string(),
  start_date: z.string().min(1, "Start date is required"),
  end_date: z.string().min(1, "End date is required"),
});

type NodeFormData = z.infer<typeof nodeSchema>;

interface NodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: NodeFormData) => void;
  initialData?: Partial<Node>;
  title: string;
  description: string;
}

/* ---------- Composant principal ---------- */
export function NodeDialog({
  open,
  onOpenChange,
  onSubmit,
  initialData,
  title,
  description,
}: NodeDialogProps) {
  // Configuration du formulaire
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<NodeFormData>({
    resolver: zodResolver(nodeSchema),
    defaultValues: {
      name: initialData?.name || "",
      type: initialData?.type || "Task",
      status: initialData?.status || "Not Started",
      description: initialData?.description || "",
      start_date:
        initialData?.start_date || new Date().toISOString().split("T")[0],
      end_date: initialData?.end_date || new Date().toISOString().split("T")[0],
    },
  });

  // Suivi dynamique des valeurs des champs "type" et "status"
  const type = watch("type");
  const status = watch("status");

  // Gestion de la soumission
  const handleFormSubmit = (data: NodeFormData) => {
    onSubmit(data);
    onOpenChange(false); // Ferme la modal après enregistrement
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        {/* En-tête du dialogue */}
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {/* Formulaire principal */}
        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          {/* Nom du node */}
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              {...register("name")}
              placeholder="Enter node name"
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          {/* Type et statut */}
          <div className="grid grid-cols-2 gap-4">
            {/* Type */}
            <div className="space-y-2">
              <Label htmlFor="type">Type</Label>
              <Select
                value={type}
                onValueChange={(value) =>
                  setValue("type", value as NodeFormData["type"])
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Feature">Feature</SelectItem>
                  <SelectItem value="User Story">User Story</SelectItem>
                  <SelectItem value="Task">Task</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Statut */}
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={status}
                onValueChange={(value) => setValue("status", value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Not Started">Not Started</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="In Review">In Review</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Blocked">Blocked</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register("description")}
              placeholder="Enter description"
              rows={3}
            />
          </div>

          {/* Dates */}
          <div className="grid grid-cols-2 gap-4">
            {/* Début */}
            <div className="space-y-2">
              <Label htmlFor="start_date">Start Date</Label>
              <Input id="start_date" type="date" {...register("start_date")} />
              {errors.start_date && (
                <p className="text-sm text-destructive">
                  {errors.start_date.message}
                </p>
              )}
            </div>

            {/* Fin */}
            <div className="space-y-2">
              <Label htmlFor="end_date">End Date</Label>
              <Input id="end_date" type="date" {...register("end_date")} />
              {errors.end_date && (
                <p className="text-sm text-destructive">
                  {errors.end_date.message}
                </p>
              )}
            </div>
          </div>

          {/* Boutons */}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Save</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
