"use client";

/**
 * Header principal de l’application.
 * - Contient le bouton d’ouverture/fermeture de la sidebar
 * - Le switch Tree ↔ Whiteboard
 * - Le bouton de thème
 * - Le lien vers la documentation
 */

import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { useTreeStore } from "@/lib/store";
import {
  FileText,
  GitBranch,
  List,
  Network,
  PanelLeft,
  PanelLeftClose,
} from "lucide-react";
import Link from "next/link";

export function AppHeader() {
  // Sélecteurs du store Zustand
  const sidebarOpen = useTreeStore((s) => s.sidebarOpen);
  const toggleSidebar = useTreeStore((s) => s.toggleSidebar);
  const viewMode = useTreeStore((s) => s.viewMode);
  const setViewMode = useTreeStore((s) => s.setViewMode);

  return (
    <header className="sticky top-0 z-50 border-b border-border/50 bg-background/70 backdrop-blur-md">
      <div className="mx-auto flex h-14 items-center justify-between px-3 sm:h-16 sm:px-6">
        {/* --- Côté gauche : logo et bouton sidebar --- */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Bouton pour ouvrir/fermer la sidebar */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleSidebar}
            aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
            aria-expanded={sidebarOpen}
            className="h-9 w-9 rounded-xl hover:bg-primary/10"
          >
            {sidebarOpen ? (
              <PanelLeftClose className="h-5 w-5 text-foreground/80" />
            ) : (
              <PanelLeft className="h-5 w-5 text-foreground/80" />
            )}
          </Button>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-linear-to-br from-primary to-primary/70 shadow-sm">
              <GitBranch className="h-4 w-4 text-primary-foreground" />
            </div>

            <div className="hidden sm:block">
              <h1 className="text-sm sm:text-base font-semibold leading-tight text-foreground">
                Interactive Decision Tree
              </h1>
              <p className="text-xs leading-none text-muted-foreground mt-1">
                Hierarchical task visualization
              </p>
            </div>
          </div>
        </div>

        {/* --- Côté droit : contrôles de vue, thème et docs --- */}
        <div className="flex items-center gap-2 sm:gap-4">
          {/* Changement de mode Tree / Whiteboard */}
          <ToggleGroup
            type="single"
            value={viewMode}
            onValueChange={(v) => v && setViewMode(v as "tree" | "whiteboard")}
            className="gap-1"
          >
            <ToggleGroupItem
              value="tree"
              aria-label="Tree view"
              className="px-2.5 py-1.5 text-xs sm:text-sm font-medium"
            >
              <List className="h-4 w-4" />
              <span className="hidden sm:inline">Tree</span>
            </ToggleGroupItem>

            <ToggleGroupItem
              value="whiteboard"
              aria-label="Whiteboard view"
              className="px-2.5 py-1.5 text-xs sm:text-sm font-medium"
            >
              <Network className="h-4 w-4" />
              <span className="hidden sm:inline">Whiteboard</span>
            </ToggleGroupItem>
          </ToggleGroup>

          {/* Bascule clair/sombre */}
          <ThemeToggle />

          {/* Lien vers la documentation */}
          <Link href="/docs" className="inline-flex">
            <Button
              variant="ghost"
              size="sm"
              className="gap-2 rounded-lg border border-border/40 bg-background/40 transition-colors hover:bg-primary/10 hover:text-foreground"
              aria-label="Open documentation"
            >
              <FileText className="h-4 w-4" />
              <span className="hidden xs:inline">Docs</span>
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
