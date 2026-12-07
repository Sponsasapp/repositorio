import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { AppChrome } from "@/components/app-chrome";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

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
      {children}
    </AppChrome>
  );
}
