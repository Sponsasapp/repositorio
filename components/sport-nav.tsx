"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ChevronRightIcon, LayersIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { SPORTS, type Sport } from "@/lib/sports";

/**
 * "Por esporte" da barra lateral (fundo navy). Fechado por padrão pra não
 * empurrar o menu; abre sozinho quando há uma modalidade ativa (?modalidade=).
 * A modalidade ativa revela os atalhos Pilotos / Empresas. Os outros
 * esportes aparecem como "em breve".
 */
export function SportNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const onListing = pathname === "/pilotos" || pathname === "/empresas";
  const activeModality = onListing ? searchParams.get("modalidade") : null;

  const [open, setOpen] = useState(Boolean(activeModality));

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="group flex w-full items-center gap-2.5 rounded-md py-2 pr-3 pl-3 text-sm text-white/60 transition-colors hover:bg-white/[0.04] hover:text-white"
      >
        <LayersIcon className="size-4 shrink-0 text-white/40 group-hover:text-white/80" strokeWidth={1.9} />
        <span className="flex-1 text-left">Por esporte</span>
        <ChevronRightIcon
          className={cn(
            "size-3.5 text-white/40 transition-transform duration-200",
            open && "rotate-90",
          )}
        />
      </button>

      {/* grid-rows 0fr→1fr = abre/fecha com altura animada, sem medir em JS */}
      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-out",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="flex flex-col gap-0.5 overflow-hidden">
          {SPORTS.map((sport) =>
            sport.available ? (
              <SportGroup
                key={sport.slug}
                sport={sport}
                activeModality={activeModality}
                pathname={pathname}
                onNavigate={onNavigate}
              />
            ) : (
              <Link
                key={sport.slug}
                href={`/esportes/${sport.slug}`}
                onClick={onNavigate}
                tabIndex={open ? undefined : -1}
                className="flex items-center gap-1.5 rounded-md py-1.5 pr-3 pl-9 text-sm text-white/35 hover:text-white/70"
              >
                <span className="truncate">{sport.label}</span>
                <span className="ml-auto shrink-0 text-[10px] text-white/30">
                  em breve
                </span>
              </Link>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

function SportGroup({
  sport,
  activeModality,
  pathname,
  onNavigate,
}: {
  sport: Sport;
  activeModality: string | null;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <div>
      <p className="py-1.5 pr-3 pl-9 text-sm font-medium text-white/70">
        {sport.label}
      </p>
      <div className="flex flex-col gap-0.5">
        {sport.modalities.map((m) => {
          const isActive = activeModality === m.value;
          return (
            <div key={m.slug}>
              <Link
                href={`/pilotos?modalidade=${encodeURIComponent(m.value)}`}
                onClick={onNavigate}
                className={cn(
                  "block rounded-md py-1.5 pr-3 pl-12 text-sm transition-colors",
                  isActive
                    ? "text-primary font-medium"
                    : "text-white/55 hover:text-white",
                )}
              >
                {m.label}
              </Link>
              {isActive && (
                <div className="flex flex-col gap-0.5">
                  <SubLink
                    href={`/pilotos?modalidade=${encodeURIComponent(m.value)}`}
                    label="Pilotos"
                    active={pathname === "/pilotos"}
                    onNavigate={onNavigate}
                  />
                  <SubLink
                    href={`/empresas?modalidade=${encodeURIComponent(m.value)}`}
                    label="Empresas"
                    active={pathname === "/empresas"}
                    onNavigate={onNavigate}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SubLink({
  href,
  label,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  active: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "block rounded-md py-1 pr-3 pl-15 text-[13px] transition-colors",
        active ? "font-medium text-white" : "text-white/45 hover:text-white",
      )}
    >
      {label}
    </Link>
  );
}
