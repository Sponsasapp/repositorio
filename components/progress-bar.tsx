import { cn } from "@/lib/utils";

/** Barra que enche ao aparecer (CSS puro, `.bar-fill` em globals.css). */
export function ProgressBar({
  pct,
  className,
  barClassName,
  label,
}: {
  pct: number;
  className?: string;
  barClassName?: string;
  /** Texto pro leitor de tela, ex.: "Progresso para Ouro". */
  label?: string;
}) {
  const v = Math.max(0, Math.min(100, Math.round(pct)));
  return (
    <span
      role="progressbar"
      aria-valuenow={v}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
      className={cn("bg-muted block h-2 overflow-hidden rounded-full", className)}
    >
      <span
        className={cn(
          "bar-fill from-primary block h-full rounded-full bg-gradient-to-r to-[#ff8a4f]",
          barClassName,
        )}
        style={{ "--w": `${v}%` } as React.CSSProperties}
      />
    </span>
  );
}
