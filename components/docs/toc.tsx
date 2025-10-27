"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { SECTIONS, SectionId } from "./constants";

export function DesktopTOC({
  active,
  onJump,
}: {
  active: SectionId;
  onJump: (id: SectionId) => void;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        On this page
      </div>
      <ul className="space-y-1 text-sm">
        {SECTIONS.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              onClick={(e) => {
                e.preventDefault();
                onJump(s.id);
              }}
              className={cn(
                "block rounded-md px-2 py-1 text-muted-foreground transition-colors hover:text-foreground",
                active === s.id && "bg-muted/40 text-foreground"
              )}
            >
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function MobileTOC({
  active,
  onJump,
}: {
  active: SectionId;
  onJump: (id: SectionId) => void;
}) {
  return (
    <Select value={active} onValueChange={(v) => onJump(v as SectionId)}>
      <SelectTrigger className="h-9 w-full">
        <SelectValue placeholder="Go to section" />
      </SelectTrigger>
      <SelectContent>
        {SECTIONS.map((s) => (
          <SelectItem key={s.id} value={s.id}>
            {s.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
