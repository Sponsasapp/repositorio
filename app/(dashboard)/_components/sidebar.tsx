"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SearchIcon } from "lucide-react";
import { LogoLink } from "@/components/logo-link";
import { cn } from "@/lib/utils";
import { navGroups, isActivePath, type NavLink } from "./nav-links";
import { SportNav } from "@/components/sport-nav";
import { openCommandPalette } from "@/components/command-palette";
import type { ProfileType } from "@/lib/types/database.types";

export function NavItem({
  link,
  pathname,
  onClick,
}: {
  link: NavLink;
  pathname: string;
  onClick?: () => void;
}) {
  const active = isActivePath(pathname, link.href);
  const Icon = link.icon;
  return (
    <Link
      href={link.href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      data-active={active}
      className={cn(
        "nav-item group flex items-center gap-2.5 rounded-md py-2 pr-3 pl-3 text-sm transition-colors duration-150",
        active
          ? "bg-white/[0.08] font-semibold text-white"
          : "text-white/60 hover:bg-white/[0.04] hover:text-white",
      )}
    >
      <Icon
        className={cn(
          "size-4 shrink-0 transition-colors",
          active ? "text-primary" : "text-white/40 group-hover:text-white/80",
        )}
        strokeWidth={active ? 2.25 : 1.9}
      />
      <span className="truncate">{link.label}</span>
    </Link>
  );
}

export function NavGroups({
  profileType,
  pathname,
  onNavigate,
}: {
  profileType: ProfileType;
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <>
      {navGroups(profileType).map((group) => (
        <div key={group.label} className="flex flex-col gap-0.5">
          <p className="px-3 pt-4 pb-1.5 text-[11px] font-medium text-white/35">
            {group.label}
          </p>
          {group.links.map((link) => (
            <NavItem
              key={link.href}
              link={link}
              pathname={pathname}
              onClick={onNavigate}
            />
          ))}
          {group.label === "Explorar" && <SportNav onNavigate={onNavigate} />}
        </div>
      ))}
    </>
  );
}

export function Sidebar({ profileType }: { profileType: ProfileType }) {
  const pathname = usePathname();

  return (
    <aside className="bg-navy text-navy-foreground border-border sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r md:flex print:hidden">
      <div className="px-5 pt-5">
        <LogoLink tagline className="px-2 text-xl" />
        <button
          type="button"
          onClick={openCommandPalette}
          className="mt-5 flex w-full items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-left text-sm text-white/45 transition-colors hover:border-white/20 hover:text-white/75"
        >
          <SearchIcon className="size-4" />
          <span className="flex-1">Ir para…</span>
          <kbd className="rounded border border-white/15 px-1.5 text-[10px] text-white/45">
            Ctrl K
          </kbd>
        </button>
      </div>
      <nav
        aria-label="Menu principal"
        className="flex flex-1 flex-col overflow-y-auto px-3 pb-6 [scrollbar-width:thin]"
      >
        <NavGroups profileType={profileType} pathname={pathname} />
      </nav>
    </aside>
  );
}
