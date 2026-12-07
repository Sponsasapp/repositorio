"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  MenuIcon,
  XIcon,
  LayoutDashboardIcon,
  SearchIcon,
  MessageCircleIcon,
  CalendarDaysIcon,
} from "lucide-react";
import { LogoLink } from "@/components/logo-link";
import { cn } from "@/lib/utils";
import { logout } from "@/app/(auth)/actions";
import { NavGroups } from "./sidebar";
import { isActivePath } from "./nav-links";
import type { ProfileType } from "@/lib/types/database.types";

/** Evento global pra abrir o drawer a partir da barra de abas. */
const OPEN_EVENT = "sponsas:open-menu";

export function MobileNav({
  email,
  profileType,
}: {
  email?: string;
  profileType: ProfileType;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const close = () => setOpen(false);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  // Trava o scroll do body enquanto aberto + fecha no Esc.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Abrir menu"
        className="text-foreground -ml-1 flex size-10 items-center justify-center rounded-md md:hidden"
      >
        <MenuIcon className="size-5" />
      </button>

      <div
        className={cn(
          "fixed inset-0 z-50 md:hidden",
          open ? "pointer-events-auto" : "pointer-events-none",
        )}
        aria-hidden={!open}
      >
        <div
          className={cn(
            "absolute inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity duration-300",
            open ? "opacity-100" : "opacity-0",
          )}
          onClick={close}
        />
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={cn(
            "bg-navy text-navy-foreground absolute inset-y-0 left-0 flex w-72 max-w-[85%] flex-col p-4 shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
            open ? "translate-x-0" : "-translate-x-full",
          )}
        >
          <div className="mb-2 flex items-center justify-between px-2">
            <LogoLink tagline className="text-xl" onNavigate={close} />
            <button
              type="button"
              onClick={close}
              aria-label="Fechar menu"
              className="flex size-10 items-center justify-center rounded-md text-white/70 hover:text-white"
            >
              <XIcon className="size-5" />
            </button>
          </div>

          {open && (
            <nav aria-label="Menu principal" className="flex flex-col overflow-y-auto">
              <NavGroups
                profileType={profileType}
                pathname={pathname}
                onNavigate={close}
              />
            </nav>
          )}

          <div className="mt-auto border-t border-white/10 pt-4">
            {email && (
              <p className="mb-2 truncate px-3 text-xs text-white/50">{email}</p>
            )}
            <form action={logout}>
              <button
                type="submit"
                className="rounded-md px-3 py-2 text-sm text-white/70 hover:text-white"
              >
                Sair
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * Barra de abas fixa no rodapé (só celular, só logado): os 4 destinos
 * mais usados ao alcance do polegar + "Menu" que abre o drawer completo.
 */
export function BottomTabBar({ profileType }: { profileType: ProfileType }) {
  const pathname = usePathname();
  const tabs = [
    { href: "/dashboard", label: "Início", icon: LayoutDashboardIcon },
    {
      href: profileType === "company" ? "/pilotos" : "/empresas",
      label: "Explorar",
      icon: SearchIcon,
    },
    { href: "/mensagens", label: "Chat", icon: MessageCircleIcon },
    { href: "/calendario", label: "Agenda", icon: CalendarDaysIcon },
  ];

  return (
    <nav
      aria-label="Atalhos"
      className="bg-navy/95 fixed inset-x-0 bottom-0 z-40 border-t border-white/10 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden print:hidden"
    >
      <ul className="grid grid-cols-5">
        {tabs.map((t) => {
          const active = isActivePath(pathname, t.href);
          const Icon = t.icon;
          return (
            <li key={t.href}>
              <Link
                href={t.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[11px] transition-colors",
                  active ? "text-primary font-semibold" : "text-white/55",
                )}
              >
                <Icon
                  className={cn(
                    "size-5 transition-transform duration-200",
                    active && "-translate-y-0.5",
                  )}
                  strokeWidth={active ? 2.25 : 1.9}
                />
                {t.label}
              </Link>
            </li>
          );
        })}
        <li>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
            className="flex h-16 w-full flex-col items-center justify-center gap-1 text-[11px] text-white/55"
          >
            <MenuIcon className="size-5" strokeWidth={1.9} />
            Menu
          </button>
        </li>
      </ul>
    </nav>
  );
}
