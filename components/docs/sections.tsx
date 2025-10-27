"use client";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Check, Link as LinkIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { URLS } from "./constants";

export function Section({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-28">
      <h2 className="mb-4 text-2xl font-bold tracking-tight text-foreground md:text-3xl">
        {title}
      </h2>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

export function QuickCard({
  title,
  steps,
  children,
}: {
  title: string;
  steps?: string[];
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <h3 className="mb-2 text-base font-semibold">{title}</h3>
      {steps ? (
        <ol className="space-y-1 pl-5 text-sm text-muted-foreground list-decimal">
          {steps.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ol>
      ) : (
        children
      )}
    </div>
  );
}

export function CodeRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    toast.success(`Copied: ${label}`);
    setTimeout(() => setCopied(false), 1200);
  };
  return (
    <div className="flex items-center gap-2">
      <span className="w-28 shrink-0 text-xs text-muted-foreground">
        {label}
      </span>
      <code className="flex-1 truncate rounded-md bg-muted px-2 py-1 text-xs">
        {value}
      </code>
      <Button variant="outline" size="sm" className="h-7 px-2" onClick={copy}>
        {copied ? (
          <Check className="h-3.5 w-3.5" />
        ) : (
          <LinkIcon className="h-3.5 w-3.5" />
        )}
      </Button>
    </div>
  );
}

export function CopyRow({ label, value }: { label: string; value: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    toast.success(`Copied: ${label}`);
    setTimeout(() => setCopied(false), 1200);
  };
  return (
    <div className="flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2">
      <div className="flex-1 truncate text-xs text-muted-foreground">
        <strong>{label}:</strong> {value}
      </div>
      <Button variant="outline" size="sm" className="h-7 px-2" onClick={copy}>
        {copied ? (
          <Check className="h-3.5 w-3.5" />
        ) : (
          <LinkIcon className="h-3.5 w-3.5" />
        )}
      </Button>
    </div>
  );
}

export function FeatureItem({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2 rounded-lg border border-border bg-card p-3 text-sm">
      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      <span className="text-muted-foreground">{text}</span>
    </div>
  );
}

export function Divider() {
  return <Separator className="my-10" />;
}

// Pré-remplis deux URLs de test
export function UrlPairs() {
  return (
    <div className="space-y-2">
      <CodeRow label="nodes.csv" value={URLS.nodes} />
      <CodeRow label="relationships.csv" value={URLS.rels} />
    </div>
  );
}
