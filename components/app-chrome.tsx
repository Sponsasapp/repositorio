import Link from "next/link";
import { HomeIcon, LogOutIcon } from "lucide-react";
import { LogoLink } from "@/components/logo-link";
import { logout } from "@/app/(auth)/actions";
import { Sidebar } from "@/app/(dashboard)/_components/sidebar";
import { MobileNav, BottomTabBar } from "@/app/(dashboard)/_components/mobile-nav";
import { NotificationBell } from "@/components/notification-bell";
import { MessageIcon } from "@/components/message-icon";
import { CalendarIcon } from "@/components/calendar-icon";
import { Avatar } from "@/components/avatar";
import { CommandPalette } from "@/components/command-palette";
import { HeaderSearchButton } from "@/components/header-search-button";
import type { ProfileType } from "@/lib/types/database.types";

/**
 * Moldura do app logado: barra lateral (desktop), header com atalhos,
 * barra de abas (celular) e busca rápida Ctrl+K. Usada pelo layout do
 * (dashboard) e pelo AppShell das páginas públicas que fazem parte do app.
 */
export function AppChrome({
  userId,
  email,
  profileType,
  displayName,
  photoUrl,
  children,
}: {
  userId: string;
  email?: string;
  profileType: ProfileType;
  displayName: string;
  photoUrl?: string | null;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-1">
      <Sidebar profileType={profileType} />
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-border bg-background/80 sticky top-0 z-30 flex items-center gap-2 border-b px-3 py-2.5 backdrop-blur-md md:px-6 print:hidden">
          <MobileNav email={email} profileType={profileType} />
          <LogoLink className="text-lg md:hidden" />
          <HeaderSearchButton />
          <div className="flex items-center gap-0.5 md:ml-auto">
            <Link
              href="/"
              aria-label="Ir para a home"
              title="Home"
              className="text-muted-foreground hover:bg-accent hover:text-foreground hidden size-10 items-center justify-center rounded-md transition-colors sm:flex"
            >
              <HomeIcon className="size-5" />
            </Link>
            <CalendarIcon userId={userId} />
            <MessageIcon userId={userId} />
            <NotificationBell userId={userId} />
          </div>
          <div className="bg-border mx-1.5 hidden h-6 w-px sm:block" />
          <Link
            href="/perfil"
            aria-label={`Meu perfil — ${displayName}`}
            title="Meu perfil"
            className="rounded-full transition-transform hover:scale-105"
          >
            <Avatar src={photoUrl} name={displayName} className="size-8 text-xs" />
          </Link>
          <form action={logout} className="hidden sm:block">
            <button
              type="submit"
              title="Sair"
              aria-label="Sair"
              className="text-muted-foreground hover:bg-accent hover:text-foreground flex size-10 items-center justify-center rounded-md transition-colors"
            >
              <LogOutIcon className="size-[18px]" />
            </button>
          </form>
        </header>
        <main className="has-tabbar flex-1 px-4 py-8 md:px-10 print:p-0">
          {children}
        </main>
      </div>
      <BottomTabBar profileType={profileType} />
      <CommandPalette profileType={profileType} />
    </div>
  );
}
