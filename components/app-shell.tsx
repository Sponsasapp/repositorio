import { createClient } from "@/lib/supabase/server";
import { SiteHeader } from "@/components/marketing/site-header";
import { AppChrome } from "@/components/app-chrome";

/**
 * Casca das páginas que são públicas mas fazem parte do app (pilotos,
 * oportunidades, rank…). Logado → mesma moldura do dashboard. Anônimo →
 * header de marketing. Assim a navegação nunca some pra quem está logado.
 */
export async function AppShell({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="flex min-h-full flex-1 flex-col">
        <SiteHeader isLoggedIn={false} />
        <main className="page-enter flex-1 px-4 py-8 md:px-10 md:py-10">
          {children}
        </main>
      </div>
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("type, name, photo_url")
    .eq("id", user.id)
    .single();

  return (
    <AppChrome
      userId={user.id}
      email={user.email}
      profileType={profile?.type ?? "athlete"}
      displayName={profile?.name || user.email || "Perfil"}
      photoUrl={profile?.photo_url}
    >
      <div className="page-enter">{children}</div>
    </AppChrome>
  );
}
