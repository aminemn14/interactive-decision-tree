"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ChevronDown, ChevronRight, Filter, Search } from "lucide-react";
import { useState } from "react";

export function SearchBox({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor="search" className="text-sm font-medium">
        <Search className="mr-2 inline h-4 w-4" />
        Search
      </Label>
      <Input
        id="search"
        placeholder="Search nodes..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9"
      />
    </div>
  );
}

export function FilterGroup({
  title,
  items,
  active,
  onToggle,
  onClear,
  counts,
}: {
  title: string;
  items: string[];
  active: Set<string>;
  onToggle: (k: string) => void;
  onClear: () => void;
  counts: Map<string, number>;
}) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">
          <Filter className="mr-2 inline h-4 w-4" />
          {title}
        </Label>
        {active.size > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClear}
            className="h-auto p-0 text-xs text-muted-foreground hover:text-foreground"
          >
            Clear
          </Button>
        )}
      </div>
      <div className="space-y-2">
        {items.map((it) => (
          <div key={it} className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Checkbox
                id={`${title}-${it}`}
                checked={active.has(it)}
                onCheckedChange={() => onToggle(it)}
              />
              <label
                htmlFor={`${title}-${it}`}
                className="text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                {it}
              </label>
            </div>
            <span className="text-xs text-muted-foreground">
              {counts.get(it) ?? 0}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SummarySection({
  total,
  types,
  typeCounts,
  statuses,
  statusCounts,
}: {
  total: number;
  types: string[];
  typeCounts: Map<string, number>;
  statuses: string[];
  statusCounts: Map<string, number>;
}) {
  const [open, setOpen] = useState(true);
  return (
    <div className="space-y-3">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between text-sm font-medium hover:text-foreground"
      >
        <span>Hierarchy Summary</span>
        {open ? (
          <ChevronDown className="h-4 w-4" />
        ) : (
          <ChevronRight className="h-4 w-4" />
        )}
      </button>

      {open && (
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between" aria-live="polite">
            <span className="text-muted-foreground">Total Nodes</span>
            <span className="font-medium">{total}</span>
          </div>

          {types.map((t) => (
            <div key={t} className="flex items-center justify-between">
              <span className="text-muted-foreground">{t}</span>
              <span className="font-medium">{typeCounts.get(t) ?? 0}</span>
            </div>
          ))}

          {statuses.map((s) => (
            <div key={s} className="flex items-center justify-between">
              <span className="text-muted-foreground">{s}</span>
              <span className="font-medium">{statusCounts.get(s) ?? 0}</span>
            </div>
          ))}
        </div>
      )}
      <Separator />
    </div>
  );
}
