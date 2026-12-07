import {
  LayoutDashboardIcon,
  UserRoundIcon,
  SearchIcon,
  CalendarDaysIcon,
  TrophyIcon,
  MessageCircleIcon,
  FlagIcon,
  TicketIcon,
  CameraIcon,
  MegaphoneIcon,
  FileTextIcon,
  HandshakeIcon,
  PackageCheckIcon,
  SettingsIcon,
  BuildingIcon,
  type LucideIcon,
} from "lucide-react";
import type { ProfileType } from "@/lib/types/database.types";

export type NavLink = {
  href: string;
  label: string;
  icon: LucideIcon;
  soon?: boolean;
  /** Palavras extras pra busca rápida (Ctrl+K). */
  keywords?: string;
};

export type NavGroup = { label: string; links: NavLink[] };

/**
 * Menu do app agrupado por intenção — o que o usuário quer fazer —
 * em vez de uma lista plana de 14 itens. Usado pela barra lateral,
 * pelo drawer mobile e pela busca rápida (Ctrl+K).
 */
export function navGroups(type: ProfileType): NavGroup[] {
  const explorar: NavLink[] = [
    {
      href: "/pilotos",
      label: type === "company" ? "Encontre pilotos" : "Pilotos",
      icon: SearchIcon,
      keywords: "buscar atletas",
    },
    {
      href: "/empresas",
      label: "Empresas",
      icon: BuildingIcon,
      keywords: "marcas patrocinadores",
    },
    { href: "/pistas", label: "Pistas", icon: FlagIcon, keywords: "autódromo" },
    { href: "/eventos", label: "Eventos", icon: TicketIcon },
    { href: "/midias", label: "Mídias", icon: CameraIcon, keywords: "foto vídeo influencer" },
    {
      href: "/oportunidades",
      label: "Oportunidades",
      icon: MegaphoneIcon,
      keywords: "vagas campanhas",
    },
    { href: "/rank", label: "Rank Sponsas", icon: TrophyIcon, keywords: "ranking" },
  ];

  return [
    {
      label: "Você",
      links: [
        { href: "/dashboard", label: "Dashboard", icon: LayoutDashboardIcon, keywords: "painel início" },
        { href: "/perfil", label: "Meu perfil", icon: UserRoundIcon, keywords: "editar" },
        { href: "/mensagens", label: "Mensagens", icon: MessageCircleIcon, keywords: "chat conversa" },
        { href: "/calendario", label: "Calendário", icon: CalendarDaysIcon, keywords: "agenda prazos" },
      ],
    },
    {
      label: "Negócios",
      links: [
        { href: "/propostas", label: "Propostas", icon: FileTextIcon, keywords: "contraproposta" },
        { href: "/patrocinios", label: "Patrocínios", icon: HandshakeIcon, keywords: "contrato pagamento" },
        { href: "/entregas", label: "Entregas", icon: PackageCheckIcon, keywords: "comprovação posts" },
      ],
    },
    { label: "Explorar", links: explorar },
    {
      label: "Conta",
      links: [
        { href: "/configuracoes", label: "Configurações", icon: SettingsIcon, keywords: "plano pro recebimentos" },
      ],
    },
  ];
}

export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(href + "/");
}
