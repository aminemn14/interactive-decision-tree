"use client";

import { Button } from "@/components/ui/button";
import { useTreeStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Plus } from "lucide-react";
import { useState } from "react";
import { NodeDialog } from "./node-dialog";

export function AddRootNodeButton({ className }: { className?: string }) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const addNode = useTreeStore((state) => state.addNode);

  const handleAdd = (data: any) => {
    addNode(data);
  };

  return (
    <>
      <Button onClick={() => setDialogOpen(true)} className={cn(className)}>
        <Plus className="mr-2 h-4 w-4" />
        Add Root Node
      </Button>

      <NodeDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onSubmit={handleAdd}
        title="Add Root Node"
        description="Create a new root-level node"
      />
    </>
  );
}
