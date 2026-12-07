import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Estado vazio com próxima ação (em vez de só "nada aqui"). */
export function EmptyState({
  title,
  text,
  actions = [],
  icon: Icon,
}: {
  title: string;
  text: string;
  actions?: { label: string; href: string }[];
  icon?: LucideIcon;
}) {
  return (
    <div className="page-enter border-border bg-card/60 relative mt-8 overflow-hidden rounded-2xl border border-dashed px-6 py-12 text-center">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-24 mx-auto size-64 rounded-full bg-[radial-gradient(circle,rgba(255,90,31,0.14),transparent_65%)]"
      />
      {Icon && (
        <span className="bg-primary/12 text-primary ring-primary/20 relative mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl ring-1">
          <Icon className="size-6" strokeWidth={1.75} />
        </span>
      )}
      <h2 className="relative text-2xl">{title}</h2>
      <p className="text-muted-foreground relative mx-auto mt-2 max-w-md text-sm leading-relaxed">
        {text}
      </p>
      {actions.length > 0 && (
        <div className="relative mt-6 flex flex-wrap justify-center gap-3">
          {actions.map((a, i) => (
            <Button key={a.href} asChild variant={i === 0 ? "default" : "outline"}>
              <Link href={a.href}>{a.label}</Link>
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
