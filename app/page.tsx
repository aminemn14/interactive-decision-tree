"use client";

import { AppHeader } from "@/components/app-header";
import { Sidebar } from "@/components/sidebar";
import { TreeView } from "@/components/tree-view";
import { WhiteboardView } from "@/components/whiteboard-view";
import { useTreeStore } from "@/lib/store";
import { useEffect } from "react";

export default function Home() {
  // État global (Zustand) pour l’UI
  const sidebarOpen = useTreeStore((s) => s.sidebarOpen);
  const viewMode = useTreeStore((s) => s.viewMode);

  useEffect(() => {
    const isMobile = window.matchMedia("(max-width: 767px)");
    const root = document.documentElement;

    const apply = () => {
      if (isMobile.matches && sidebarOpen) {
        root.classList.add("overflow-hidden", "overscroll-none");
        root.style.touchAction = "none";
      } else {
        root.classList.remove("overflow-hidden", "overscroll-none");
        root.style.touchAction = "";
      }
    };

    apply();
    isMobile.addEventListener("change", apply); // gère le resize
    return () => {
      isMobile.removeEventListener("change", apply);
      root.classList.remove("overflow-hidden", "overscroll-none");
      root.style.touchAction = "";
    };
  }, [sidebarOpen]);

  // Ouverte par défaut sur desktop, fermée sur mobile
  useEffect(() => {
    const isDesktop = window.matchMedia("(min-width: 768px)").matches;
    useTreeStore.setState({ sidebarOpen: isDesktop });
  }, []);

  // Empêche les clignotements au chargement (thème, affichage, etc.)

  /**
   * Classes de l’aside:
   * - mobile: panneau latéral en position fixed sous le header, plein écran en hauteur
   * - desktop: inline (static) avec une hauteur fixe = viewport - header pour scroll indépendant
   * - animations d’ouverture/fermeture + masquage hors écran en mobile
   */
  const asideClasses = [
    "shrink-0 transition-all duration-300 ease-in-out",
    // mobile: fixé entre le haut et le bas, sous le header (top-14/16)
    "fixed top-14 sm:top-16 bottom-0 left-0 z-40 w-[85vw] max-w-[320px] bg-background border-r border-border",
    // desktop: redevient un conteneur normal avec hauteur fixe
    "md:static md:h-[calc(100vh-64px)] md:transition-[width,opacity] md:duration-300",
    sidebarOpen
      ? "translate-x-0 opacity-100 md:w-80 md:opacity-100"
      : "-translate-x-full opacity-0 md:w-0 md:opacity-0 md:overflow-hidden md:pointer-events-none md:border-r-0",
  ].join(" ");

  return (
    <div className="flex min-h-dvh flex-col bg-background">
      {/* Header sticky */}
      <AppHeader />

      {/* Shell 2 colonnes: aside + main. overflow-hidden pour clipper les scrolls internes */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Overlay mobile pour fermer la sidebar au clic */}
        {sidebarOpen && (
          <button
            aria-label="Close sidebar overlay"
            className="fixed inset-0 z-30 bg-black/30 backdrop-blur-[1px] md:hidden"
            onClick={() => useTreeStore.setState({ sidebarOpen: false })}
          />
        )}

        {/* Sidebar: son contenu possède son propre ScrollArea interne */}
        <aside className={asideClasses} aria-hidden={!sidebarOpen}>
          <Sidebar />
        </aside>

        {/* Main: occupe tout l’espace restant et gère son propre scroll vertical */}
        <main
          className={[
            "flex-1 overflow-hidden transition-[padding] duration-300",
            sidebarOpen ? "md:pl-0" : "md:pl-6",
            // bloque les clics/gestes derrière en mobile
            sidebarOpen ? "pointer-events-none md:pointer-events-auto" : "",
          ].join(" ")}
          // option accessibilité: masque la région derrière en mobile
          aria-hidden={sidebarOpen ? true : undefined}
        >
          {viewMode === "tree" ? (
            // Vue arborescente: conteneur scrollable
            <div className="h-full overflow-auto">
              <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
                {/* Intro section */}
                <div className="mb-4 sm:mb-6">
                  <h2 className="text-xl sm:text-2xl font-semibold text-foreground">
                    Interactive Decision Tree
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Manage features, user stories, and tasks in a hierarchical
                    structure
                  </p>
                </div>

                {/* Carte principale de l’arbre */}
                <div className="rounded-lg border border-border bg-card p-4 sm:p-6 shadow-sm transition-shadow hover:shadow-md">
                  <TreeView />
                </div>

                {/* Trois encarts d’info illustratifs */}
                <div className="mt-6 grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-lg border border-border bg-card p-4 shadow-sm transition-all hover:shadow-md hover:border-primary/50">
                    <h3 className="mb-2 font-semibold text-foreground">
                      CRUD Operations
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Create, edit, and delete nodes with full validation and
                      relationship management
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-card p-4 shadow-sm transition-all hover:shadow-md hover:border-primary/50">
                    <h3 className="mb-2 font-semibold text-foreground">
                      Drag &amp; Drop
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Rearrange nodes while preventing circular dependencies
                    </p>
                  </div>
                  <div className="rounded-lg border border-border bg-card p-4 shadow-sm transition-all hover:shadow-md hover:border-primary/50">
                    <h3 className="mb-2 font-semibold text-foreground">
                      Performance Optimized
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Virtualized rendering and efficient state management for
                      large datasets
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            // Whiteboard: occupe tout le viewport restant sous le header
            <div className="h-[calc(100dvh-56px)] sm:h-[calc(100dvh-64px)] bg-muted/10">
              <WhiteboardView />
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
