"use client";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { buildStatuses, buildTypes, countBy } from "@/lib/derived";
import { noFilters, toggleInSet } from "@/lib/filters";
import { useTreeStore } from "@/lib/store";
import { QuickActions } from "../quick-actions";
import { FilterGroup, SearchBox, SummarySection } from "./sidebar-parts";

export function Sidebar() {
  const { nodes, filters, setFilters } = useTreeStore();
  const hasData = nodes.length > 0;

  const types = buildTypes(nodes, filters.types);
  const statuses = buildStatuses(nodes, filters.statuses);

  const typeCounts = countBy(nodes, "type");
  const statusCounts = countBy(nodes, "status");

  const hasActiveFilters =
    filters.types.size > 0 ||
    filters.statuses.size > 0 ||
    filters.searchQuery.length > 0;

  return (
    <div className="flex h-full flex-col border-r border-border bg-card pt-18 sm:pt-0">
      <div className="border-b border-border px-4 pb-4 sm:p-4">
        <h2 className="text-lg font-semibold text-foreground">Navigation</h2>
        <p className="text-sm text-muted-foreground">
          Filters and quick actions
        </p>
      </div>

      <ScrollArea className="sidebar-scroll flex-1 min-h-0 overflow-y-auto">
        <div className="space-y-6 p-4 pb-24">
          {hasData && (
            <>
              <SearchBox
                value={filters.searchQuery}
                onChange={(v) => setFilters({ searchQuery: v })}
              />

              <Separator />

              <FilterGroup
                title="Type"
                items={types}
                active={filters.types}
                counts={typeCounts}
                onToggle={(t) =>
                  setFilters({ types: toggleInSet(filters.types, t) })
                }
                onClear={() => setFilters({ types: new Set() })}
              />

              <Separator />

              <FilterGroup
                title="Status"
                items={statuses}
                active={filters.statuses}
                counts={statusCounts}
                onToggle={(s) =>
                  setFilters({ statuses: toggleInSet(filters.statuses, s) })
                }
                onClear={() => setFilters({ statuses: new Set() })}
              />

              {hasActiveFilters && (
                <>
                  <Separator />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setFilters(noFilters)}
                    className="w-full bg-transparent"
                  >
                    Clear All Filters
                  </Button>
                </>
              )}

              <Separator />

              <SummarySection
                total={nodes.length}
                types={types}
                typeCounts={typeCounts}
                statuses={statuses}
                statusCounts={statusCounts}
              />
            </>
          )}

          {/* Toujours visible */}
          <QuickActions />
        </div>
      </ScrollArea>
    </div>
  );
}
