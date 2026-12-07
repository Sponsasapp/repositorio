"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Dialog as DialogPrimitive } from "radix-ui";
import {
  SearchIcon,
  CornerDownLeftIcon,
  PlusIcon,
  IdCardIcon,
  HomeIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { startRouteLoader } from "@/components/route-loader";
import {
  navGroups,
  type NavLink,
} from "@/app/(dashboard)/_components/nav-links";
import type { ProfileType } from "@/lib/types/database.types";

const OPEN_EVENT = "sponsas:command-palette";

/** Abre a busca rápida de qualquer lugar (botão da sidebar, header…). */
export function openCommandPalette() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

type Item = NavLink & { group: string };

function normalize(s: string) {
  return s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();
}

/**
 * Busca rápida (Ctrl/⌘ + K): digita um pedaço do nome e vai direto pra
 * tela, sem caçar no menu. Setas navegam, Enter abre, Esc fecha.
 */
export function CommandPalette({ profileType }: { profileType: ProfileType }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const listRef = useRef<HTMLUListElement>(null);

  const items: Item[] = useMemo(() => {
    const actions: Item[] = [
      { group: "Ações", href: "/perfil", label: "Editar meu perfil", icon: IdCardIcon, keywords: "foto bio redes" },
      ...(profileType === "company"
        ? [{ group: "Ações", href: "/oportunidades/nova", label: "Publicar oportunidade", icon: PlusIcon, keywords: "nova vaga campanha" }]
        : [{ group: "Ações", href: "/perfil/dados", label: "Dados para contrato", icon: IdCardIcon, keywords: "cpf cnpj endereço" }]),
      { group: "Ações", href: "/", label: "Ir para a home", icon: HomeIcon, keywords: "site inicio" },
    ];
    const nav = navGroups(profileType).flatMap((g) =>
      g.links.map((l) => ({ ...l, group: g.label })),
    );
    return [...nav, ...actions];
  }, [profileType]);

  const results = useMemo(() => {
    const q = normalize(query.trim());
    if (!q) return items;
    return items.filter((i) =>
      normalize(`${i.label} ${i.keywords ?? ""} ${i.group}`).includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    const onOpen = () => setOpen(true);
    document.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, []);

  function onOpenChange(v: boolean) {
    setOpen(v);
    if (!v) {
      setQuery("");
      setIndex(0);
    }
  }

  function go(item: Item | undefined) {
    if (!item) return;
    onOpenChange(false);
    if (item.href !== window.location.pathname && item.href !== "/") startRouteLoader();
    router.push(item.href);
  }

  function onInputKey(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[index]);
    }
  }

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${index}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [index]);

  let lastGroup = "";

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0 fixed inset-0 z-50 bg-black/55 backdrop-blur-sm duration-200" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="bg-popover text-popover-foreground data-open:animate-in data-open:fade-in-0 data-open:zoom-in-[0.97] data-open:slide-in-from-top-2 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-[0.97] fixed top-[12vh] left-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/10 duration-200 outline-none"
        >
          <DialogPrimitive.Title className="sr-only">Ir para</DialogPrimitive.Title>
          <div className="flex items-center gap-3 border-b border-white/10 px-4">
            <SearchIcon className="text-muted-foreground size-4 shrink-0" />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setIndex(0);
              }}
              onKeyDown={onInputKey}
              placeholder="Pra onde você quer ir?"
              aria-label="Buscar tela ou ação"
              className="placeholder:text-muted-foreground h-14 flex-1 bg-transparent text-[15px] outline-none"
            />
            <kbd className="text-muted-foreground rounded border border-white/15 px-1.5 py-0.5 text-[10px]">
              Esc
            </kbd>
          </div>

          <ul ref={listRef} role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
            {results.length === 0 && (
              <li className="text-muted-foreground px-3 py-8 text-center text-sm">
                Nada com “{query}”. Tente “propostas”, “rank” ou “perfil”.
              </li>
            )}
            {results.map((item, i) => {
              const header = item.group !== lastGroup ? item.group : null;
              lastGroup = item.group;
              const Icon = item.icon;
              const active = i === index;
              return (
                <li key={`${item.group}-${item.href}`}>
                  {header && (
                    <p className="text-muted-foreground px-3 pt-3 pb-1 text-[11px] font-medium">
                      {header}
                    </p>
                  )}
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    data-index={i}
                    onMouseMove={() => setIndex(i)}
                    onClick={() => go(item)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors duration-100",
                      active ? "bg-primary/15 text-foreground" : "text-foreground/80",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 shrink-0",
                        active ? "text-primary" : "text-muted-foreground",
                      )}
                    />
                    <span className="flex-1">{item.label}</span>
                    {active && (
                      <CornerDownLeftIcon className="text-muted-foreground size-3.5" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
