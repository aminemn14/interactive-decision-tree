"use client";

/**
 * QuickActions
 * ---
 * Panneau d’actions rapides dans la sidebar :
 * - Import local (fichiers .csv)
 * - Chargement via URL distante
 * - Démo intégrée (fichiers dans /public)
 * - Export CSV
 * - Réinitialisation complète du store
 *
 * Sert d’interface utilisateur pour manipuler facilement
 * les données du graphe (nodes + relationships).
 */

import { AddRootNodeButton } from "@/components/add-root-node-button";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useTreeStore } from "@/lib/store";
import {
  Download,
  Link as LinkIcon,
  Loader2,
  Play,
  RotateCcw,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";

export function QuickActions() {
  // Fonctions du store global
  const loadData = useTreeStore((s) => s.loadData);
  const exportToCSV = useTreeStore((s) => s.exportToCSV);

  // États de données
  const nodesCount = useTreeStore((s) => s.nodes.length);
  const relsCount = useTreeStore((s) => s.relationships.length);
  const hasData = nodesCount > 0 || relsCount > 0;

  const [busy, setBusy] = useState(false);

  /* ---------- 1. Import depuis fichiers locaux ---------- */

  // Références des inputs fichiers (non visibles)
  const nodesInputRef = useRef<HTMLInputElement>(null);
  const relsInputRef = useRef<HTMLInputElement>(null);
  const nodesFileRef = useRef<File | null>(null);
  const relsFileRef = useRef<File | null>(null);

  // Étape 1 : choix du fichier nodes.csv
  const triggerSelect = () => nodesInputRef.current?.click();

  // Étape 2 : quand le fichier nodes.csv est sélectionné
  const onNodesPicked = () => {
    nodesFileRef.current = nodesInputRef.current?.files?.[0] || null;
    relsInputRef.current?.click(); // Demande relationships.csv ensuite
  };

  // Étape 3 : quand relationships.csv est sélectionné
  const onRelsPicked = async () => {
    relsFileRef.current = relsInputRef.current?.files?.[0] || null;
    if (!nodesFileRef.current || !relsFileRef.current) return;

    setBusy(true);
    try {
      // Crée des URLs temporaires pour lecture locale
      const nUrl = URL.createObjectURL(nodesFileRef.current);
      const rUrl = URL.createObjectURL(relsFileRef.current);
      await loadData(nUrl, rUrl);
      URL.revokeObjectURL(nUrl);
      URL.revokeObjectURL(rUrl);
    } finally {
      // Reset des refs
      if (nodesInputRef.current) nodesInputRef.current.value = "";
      if (relsInputRef.current) relsInputRef.current.value = "";
      nodesFileRef.current = null;
      relsFileRef.current = null;
      setBusy(false);
    }
  };

  /* ---------- 2. Chargement depuis des URLs distantes ---------- */

  const [nodesUrl, setNodesUrl] = useState("");
  const [relsUrl, setRelsUrl] = useState("");

  // Vérifie si l’URL semble bien être un CSV valide
  const looksCsvUrl = (v: string) =>
    /^https?:\/\/.+\/[^/?#]+\.csv(\?.*)?$/i.test(v.trim());

  const urlsValid = looksCsvUrl(nodesUrl) && looksCsvUrl(relsUrl);

  // Exécute le chargement distant
  const onLoadFromUrl = async () => {
    if (!urlsValid) return;
    setBusy(true);
    try {
      await loadData(nodesUrl.trim(), relsUrl.trim());
    } finally {
      setBusy(false);
    }
  };

  /* ---------- 3. Démo intégrée (/public/nodes.csv) ---------- */

  const onLoadDemo = async () => {
    setBusy(true);
    try {
      await loadData("/nodes.csv", "/relationships.csv");
    } finally {
      setBusy(false);
    }
  };

  /* ---------- 4. Réinitialisation complète du store ---------- */

  const onReset = () => {
    if (!confirm("Reset all data and filters?")) return;

    // Nettoyage complet du store Zustand
    useTreeStore.setState({
      nodes: [],
      relationships: [],
      tree: [],
      filteredTree: [],
      isLoading: false,
      error: null,
      nodePositions: new Map(),
      filters: { types: new Set(), statuses: new Set(), searchQuery: "" },
    } as any);

    // Réinitialisation des inputs et URLs
    setNodesUrl("");
    setRelsUrl("");
    if (nodesInputRef.current) nodesInputRef.current.value = "";
    if (relsInputRef.current) relsInputRef.current.value = "";
    nodesFileRef.current = null;
    relsFileRef.current = null;
  };

  /* ---------- Rendu ---------- */
  return (
    <div className="rounded-xl border border-border bg-card p-4 shadow-sm">
      <h3 className="mb-1 text-base font-semibold">Quick Actions</h3>
      <p className="mb-4 text-xs text-muted-foreground">
        Load data, run a demo, or manage the tree.
      </p>

      {/* Import local */}
      <section className="space-y-2">
        <h4 className="text-sm font-medium">Import from local files</h4>
        <p className="text-xs text-muted-foreground">
          Select <span className="font-medium">nodes.csv</span> first, then{" "}
          <span className="font-medium">relationships.csv</span>.
        </p>

        {/* Inputs cachés */}
        <input
          ref={nodesInputRef}
          type="file"
          accept=".csv"
          onChange={onNodesPicked}
          className="hidden"
          aria-label="Select nodes.csv"
        />
        <input
          ref={relsInputRef}
          type="file"
          accept=".csv"
          onChange={onRelsPicked}
          className="hidden"
          aria-label="Select relationships.csv"
        />

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={triggerSelect}
          disabled={busy}
          className="w-full justify-start bg-transparent"
        >
          {busy ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Upload className="mr-2 h-4 w-4" />
          )}
          Import CSV (Local)
        </Button>
      </section>

      <Separator className="my-4" />

      {/* Chargement via URL */}
      <section className="space-y-2">
        <h4 className="text-sm font-medium">Load from URLs</h4>
        <div className="space-y-2">
          <div className="space-y-1">
            <Label htmlFor="nodesUrl" className="text-xs">
              nodes.csv URL
            </Label>
            <Input
              id="nodesUrl"
              placeholder="https://example.com/nodes.csv"
              value={nodesUrl}
              onChange={(e) => setNodesUrl(e.target.value)}
              className="h-8"
              aria-invalid={!!nodesUrl && !looksCsvUrl(nodesUrl)}
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="relsUrl" className="text-xs">
              relationships.csv URL
            </Label>
            <Input
              id="relsUrl"
              placeholder="https://example.com/relationships.csv"
              value={relsUrl}
              onChange={(e) => setRelsUrl(e.target.value)}
              className="h-8"
              aria-invalid={!!relsUrl && !looksCsvUrl(relsUrl)}
            />
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onLoadFromUrl}
            disabled={busy || !urlsValid}
            className="w-full justify-start bg-transparent"
          >
            <LinkIcon className="mr-2 h-4 w-4" />
            Load from URL
          </Button>

          {!urlsValid && (nodesUrl || relsUrl) ? (
            <p className="text-xs text-muted-foreground">
              Enter two public URLs ending with <code>.csv</code>.
            </p>
          ) : null}
        </div>
      </section>

      <Separator className="my-4" />

      {/* Démo */}
      <section className="space-y-2">
        <h4 className="text-sm font-medium">Built-in demo</h4>
        <p className="text-xs text-muted-foreground">
          Loads files from <code>/public</code>.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onLoadDemo}
          disabled={busy}
          className="w-full justify-start bg-transparent"
        >
          <Play className="mr-2 h-4 w-4" />
          Load Demo (/public)
        </Button>
      </section>

      <Separator className="my-4" />

      {/* Maintenance */}
      <section className="space-y-2">
        <h4 className="text-sm font-medium">Maintenance</h4>
        <div className="space-y-2">
          {/* Ajouter une racine */}
          <AddRootNodeButton className="w-full justify-start" />

          {/* Export CSV */}
          <Button
            variant="outline"
            size="sm"
            onClick={exportToCSV}
            className="w-full justify-start bg-transparent"
          >
            <Download className="mr-2 h-4 w-4" />
            Export CSV
          </Button>
        </div>
      </section>

      {/* Reset global */}
      {hasData && (
        <section className="mt-8">
          <Button
            type="button"
            size="sm"
            onClick={onReset}
            className="w-full justify-start bg-red-500 text-white transition duration-300 hover:bg-red-600 dark:hover:bg-red-400"
            aria-label="Reset all data"
          >
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset data
          </Button>
        </section>
      )}
    </div>
  );
}
