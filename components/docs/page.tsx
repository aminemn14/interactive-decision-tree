"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeft, ListTree, PlugZap, Rocket, ScrollText } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { SectionId, SECTIONS, URLS } from "./constants";
import {
  CopyRow,
  Divider,
  FeatureItem,
  QuickCard,
  Section,
  UrlPairs,
} from "./sections";
import { DesktopTOC, MobileTOC } from "./toc";
import {
  computeActiveId,
  getStickyOffsetPx,
  scrollToIdWithOffset,
} from "./utils";

export function DocsScreen() {
  const [active, setActive] = useState<SectionId>(SECTIONS[0].id);
  const lockRef = useRef<number>(0);
  const ids = useMemo(() => SECTIONS.map((s) => s.id), []);

  // Sync via scroll + resize + hashchange
  useEffect(() => {
    const onScroll = () => {
      if (Date.now() < lockRef.current) return;
      const id = computeActiveId(ids, getStickyOffsetPx());
      setActive((prev) => (prev === id ? prev : (id as SectionId)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("hashchange", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("hashchange", onScroll);
    };
  }, [ids]);

  const jumpTo = (id: SectionId) => {
    // active tout de suite le TOC
    setActive(id);
    // scroll manuel avec offset sticky, puis gèle l’auto-maj
    const { lockedUntil } = scrollToIdWithOffset(id, 600);
    lockRef.current = lockedUntil;
    // sécurité: libère le gel passé ce délai
    setTimeout(() => (lockRef.current = 0), 650);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header sticky avec data-attr */}
      <header
        data-docs-header
        className="sticky top-0 z-40 border-b border-border/60 bg-card/70 backdrop-blur-md"
      >
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3">
          <Link href="/">
            <Button variant="ghost" size="sm" className="gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Tree
            </Button>
          </Link>
          <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground">
            <ListTree className="h-4 w-4" />
            Interactive Decision Tree • Docs
          </div>
        </div>
      </header>

      {/* Barre utilitaire mobile avec data-attr */}
      <div
        data-docs-mobilebar
        className="lg:hidden sticky top-[56px] z-30 border-y border-border/60 bg-card/90 backdrop-blur px-4 py-3"
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-3">
          <MobileTOC active={active} onJump={jumpTo} />

          <div className="flex items-center justify-between gap-2">
            <Button
              variant="outline"
              size="sm"
              className="h-9 flex-1"
              onClick={async () => {
                await navigator.clipboard.writeText(URLS.nodes);
                toast.success("Copied: nodes.csv");
              }}
            >
              Copy nodes
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="h-9 flex-1"
              onClick={async () => {
                await navigator.clipboard.writeText(URLS.rels);
                toast.success("Copied: relationships.csv");
              }}
            >
              Copy relations
            </Button>
          </div>
        </div>
      </div>

      {/* Hero */}
      <section className="border-b border-border/60 bg-card">
        <div className="mx-auto max-w-6xl px-6 py-12">
          <h1 className="text-4xl font-bold tracking-tight text-foreground">
            Interactive Decision Tree Docs
          </h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground">
            Learn how to load data, use the demo, and explore all interactive
            features.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="#quickstart"
              onClick={(e) => {
                e.preventDefault();
                jumpTo("quickstart");
              }}
            >
              <Button size="sm" className="gap-2">
                <Rocket className="h-4 w-4" />
                Quick Start
              </Button>
            </a>
            <a
              href="#loading"
              onClick={(e) => {
                e.preventDefault();
                jumpTo("loading");
              }}
            >
              <Button variant="outline" size="sm" className="gap-2">
                <PlugZap className="h-4 w-4" />
                Loading Options
              </Button>
            </a>
            <a
              href="#scalability"
              onClick={(e) => {
                e.preventDefault();
                jumpTo("scalability");
              }}
            >
              <Button variant="outline" size="sm" className="gap-2">
                <ScrollText className="h-4 w-4" />
                Scalability
              </Button>
            </a>
          </div>
        </div>
      </section>

      {/* Layout principal */}
      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-12 px-6 py-12 lg:grid-cols-[1fr_260px]">
        <article className="prose prose-invert max-w-none">
          <Section id="overview" title="Overview">
            <p>
              The app parses CSV files (<code>nodes.csv</code> and{" "}
              <code>relationships.csv</code>) and visualizes them in Tree and
              Whiteboard views. State management uses Zustand.
            </p>
          </Section>

          <Divider />

          <Section id="quickstart" title="Quick Start">
            <div className="not-prose grid gap-6 md:grid-cols-2 *:min-w-0">
              <QuickCard
                title="A) Built-in Demo"
                steps={[
                  "Open the sidebar → Quick Actions.",
                  "Click Load Demo (/public).",
                ]}
              />
              <QuickCard title="B) Load from URLs">
                <p className="text-sm text-muted-foreground">
                  Paste these origin URLs:
                </p>
                <div className="mt-2 space-y-2">
                  <UrlPairs />
                </div>
              </QuickCard>
            </div>

            <div className="not-prose mt-6">
              <QuickCard title="C) Import local files">
                <p className="text-sm text-muted-foreground">
                  Click <strong>Import CSV (Local)</strong>, then pick{" "}
                  <code>nodes.csv</code> and <code>relationships.csv</code>.
                </p>
              </QuickCard>
            </div>
          </Section>

          <Divider />

          <Section id="loading" title="Loading Options">
            <ul className="leading-relaxed text-muted-foreground">
              <li>
                <strong>Demo:</strong> loads from <code>/public</code>.
              </li>
              <li>
                <strong>URLs:</strong> accepts public URLs ending in{" "}
                <code>.csv</code>.
              </li>
              <li>
                <strong>Local:</strong> uses Object URLs, no server needed.
              </li>
            </ul>
          </Section>

          <Divider />

          <Section id="features" title="Features">
            <div className="grid gap-4 sm:grid-cols-2">
              {[
                "Tree View with hierarchical structure and drag-and-drop reordering",
                "Whiteboard View for spatial organization of nodes and relationships",
                "Search and filter by type or status",
                "Add, edit, or delete nodes with instant reactivity",
                "Export or import data as CSV",
                "Responsive interface with dark mode",
              ].map((t) => (
                <FeatureItem key={t} text={t} />
              ))}
            </div>
          </Section>

          <Divider />

          <Section id="troubleshooting" title="Troubleshooting">
            <ul className="leading-relaxed text-muted-foreground">
              <li>
                If loading fails, prefer origin URLs ending in <code>.csv</code>
                .
              </li>
              <li>Check DevTools → Network for errors.</li>
            </ul>
          </Section>

          <Divider />

          <Section id="scalability" title="Scalability & Optimization">
            <ul className="leading-relaxed text-muted-foreground">
              <li>Virtualized rendering for large datasets.</li>
              <li>O(1) Map lookups.</li>
              <li>Incremental updates.</li>
              <li>Lazy loading for deep hierarchies.</li>
              <li>CSV parsing in Web Workers.</li>
              <li>Future: real-time sync via WebSocket.</li>
            </ul>
          </Section>
        </article>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-6">
            <DesktopTOC active={active} onJump={jumpTo} />

            <div className="rounded-xl border border-border bg-card p-4">
              <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Test URLs
              </div>
              <div className="space-y-3 text-sm">
                <CopyRow label="nodes.csv" value={URLS.nodes} />
                <CopyRow label="relationships.csv" value={URLS.rels} />
              </div>
            </div>
          </div>
        </aside>
      </main>

      <footer className="border-t border-border/60 bg-card py-4">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 text-sm text-muted-foreground">
          <Link
            href={"/"}
            className="hover:text-foreground transition duration-300 pointer"
          >
            Interactive Decision Tree
          </Link>
          <Link
            href="https://amine-moumen.fr"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition duration-300 pointer"
          >
            Developed by <strong>Amine Moumen</strong>
          </Link>
        </div>
      </footer>
    </div>
  );
}
