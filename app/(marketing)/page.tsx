import Link from "next/link";
import {
  TrophyIcon,
  ArrowRightIcon,
  CheckIcon,
  UserRoundPlusIcon,
  SearchIcon,
  PackageCheckIcon,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { pickPrimaryModality, modalityLabel } from "@/lib/sports";
import { tierInfo } from "@/lib/rank";
import { formatCompact } from "@/lib/format";
import { PilotCard, type PilotCardData } from "@/components/pilot-card";
import { Avatar } from "@/components/avatar";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/marketing/eyebrow";
import { LaunchIntro, INTRO_DECIDE_SCRIPT } from "@/components/marketing/launch-intro";
import { cn } from "@/lib/utils";
import type { RankTier } from "@/lib/types/database.types";

const MES = new Date().toLocaleDateString("pt-BR", { month: "long" });
const POST_PLATFORM: Record<string, string> = {
  instagram: "Instagram",
  tiktok: "TikTok",
  youtube: "YouTube",
};

function isoDaysAgo(n: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

export default async function HomePage() {
  const supabase = await createClient();

  const { data } = await supabase
    .from("profiles")
    .select(
      "id, name, photo_url, city, state, plan, athlete_modalities!inner(modality, category, rank_tier, rank_score), athlete_cars(photo_url, position, modality), social_links(followers, avg_interactions)",
    )
    .eq("type", "athlete")
    .limit(60);

  type Joined = {
    id: string;
    name: string;
    photo_url: string | null;
    city: string | null;
    state: string | null;
    plan: "free" | "pro";
    athlete_modalities: {
      modality: string;
      category: string | null;
      rank_tier: RankTier | null;
      rank_score: number | null;
    }[];
    athlete_cars: {
      photo_url: string | null;
      position: number;
      modality: string;
    }[];
    social_links: { followers: number | null; avg_interactions: number | null }[];
  };

  const athletes = (data ?? []) as unknown as Joined[];

  const toCard = (p: Joined): PilotCardData & { score: number | null } => {
    const mod = pickPrimaryModality(p.athlete_modalities);
    const followers = p.social_links.reduce((s, l) => s + (l.followers ?? 0), 0);
    const interactions = p.social_links.reduce(
      (s, l) => s + (l.avg_interactions ?? 0),
      0,
    );
    return {
      id: p.id,
      name: p.name,
      photo_url: p.photo_url,
      car_photo_url:
        [...p.athlete_cars]
          .filter((c) => c.modality === mod?.modality)
          .sort((a, b) => a.position - b.position)
          .find((c) => c.photo_url)?.photo_url ?? null,
      city: p.city,
      state: p.state,
      modality: mod?.modality ?? null,
      category: mod?.category ?? null,
      tier: mod?.rank_tier ?? null,
      isPro: p.plan === "pro",
      followers,
      engagement:
        followers > 0 && interactions > 0
          ? Math.min((interactions / followers) * 100, 100)
          : null,
      score: mod?.rank_score ?? null,
    };
  };

  const cards = athletes.map(toCard);
  const top3 = cards
    .filter((c) => c.score != null)
    .sort((a, b) => (b.score ?? 0) - (a.score ?? 0))
    .slice(0, 3);
  const destaques: PilotCardData[] = cards.slice(0, 3);

  // Post mais curtido dos últimos 30 dias (por posted_on, ou created_at se vazio)
  const { data: postData } = await supabase
    .from("athlete_posts")
    .select(
      "id, platform, url, likes, image_url, posted_on, created_at, athlete:profiles!athlete_posts_athlete_id_fkey(id, name, photo_url)",
    )
    .order("likes", { ascending: false })
    .limit(30);

  type PostRow = {
    id: string;
    platform: string;
    url: string;
    likes: number;
    image_url: string | null;
    posted_on: string | null;
    created_at: string;
    athlete: { id: string; name: string; photo_url: string | null } | null;
  };
  const cutoff = isoDaysAgo(30);
  const postDoMes = ((postData ?? []) as unknown as PostRow[])
    .filter((p) => (p.posted_on ?? p.created_at.slice(0, 10)) >= cutoff)
    .sort((a, b) => b.likes - a.likes)[0];

  return (
    <main>
      {/* decide antes da pintura se a abertura toca (1x por sessão) */}
      <script dangerouslySetInnerHTML={{ __html: INTRO_DECIDE_SCRIPT }} />
      <LaunchIntro />
      {/* Hero — largada: a árvore acende, o verde dispara e o título "larga" */}
      <section className="hero-atmosphere relative overflow-hidden">
        <div className="mx-auto max-w-[1120px] px-6 pt-14 pb-20 md:pt-20">
          <div className="grid items-center gap-14 md:grid-cols-[1.1fr_0.9fr]">
            <div className="flex gap-5 md:gap-7">
              <StartTree />
              <div className="min-w-0">
                <h1 className="launch text-[2.75rem] leading-[0.95] font-extrabold sm:text-6xl md:text-[4.25rem]">
                  Patrocínio sem
                  <br />
                  <span className="text-gradient">mensagem no escuro.</span>
                </h1>
                <span
                  aria-hidden="true"
                  className="launch-streak via-primary mt-4 block h-[2px] w-2/3 origin-left bg-gradient-to-r from-transparent to-transparent"
                />
                <p className="launch launch-2 text-muted-foreground mt-4 max-w-md text-lg leading-relaxed">
                  Pilotos organizam o perfil comercial e as entregas. Marcas
                  encontram quem combina com elas e acompanham cada patrocínio
                  num só lugar.
                </p>

                <ul className="launch launch-2 mt-6 flex flex-col gap-2.5">
                  {[
                    ["Perfil comercial", "resultados, redes e tabela de preços."],
                    ["Rank Sponsas", "quem entrega no prazo sobe — e vale mais."],
                    ["Entregas acompanhadas", "cada acordo vira um checklist com aprovação."],
                  ].map(([t, d]) => (
                    <li key={t} className="flex items-start gap-2.5 text-sm">
                      <span className="bg-primary/15 text-primary mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full">
                        <CheckIcon className="size-3" strokeWidth={3} />
                      </span>
                      <span className="text-muted-foreground">
                        <span className="text-foreground font-semibold">{t}:</span>{" "}
                        {d}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="launch launch-3 mt-8 flex flex-wrap gap-3">
                  <Button asChild size="lg">
                    <Link href="/cadastro?tipo=piloto">Criar perfil de piloto</Link>
                  </Button>
                  <Button asChild size="lg" variant="outline">
                    <Link href="/para-empresas">Sou uma empresa</Link>
                  </Button>
                </div>
                {athletes.length > 0 && (
                  <p className="launch launch-3 text-muted-foreground mt-4 text-xs">
                    <span className="text-foreground num font-semibold">
                      {athletes.length}
                    </span>{" "}
                    pilotos com perfil ativo
                  </p>
                )}
              </div>
            </div>

            <div className="launch launch-3">
              {top3.length > 0 ? (
                <RankPodiumCard top3={top3} mes={MES} />
              ) : (
                <ExemploPatrocinio />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Faixa em loop */}
      <div className="bg-primary overflow-hidden py-3" aria-hidden="true">
        <div className="marquee">
          <div className="marquee-track">
            {[0, 1].map((rep) => (
              <div key={rep} className="flex shrink-0 items-center gap-12 pr-12">
                {[
                  "Arrancada",
                  "Kart",
                  "Circuito",
                  "Drift",
                  "Dinheiro",
                  "Permuta",
                  "Rank Sponsas",
                  "Entregas acompanhadas",
                ].map((t) => (
                  <span
                    key={t}
                    className="text-primary-foreground font-[family-name:var(--font-heading)] flex items-center gap-3 text-xl font-bold tracking-wide uppercase"
                  >
                    {t}
                    <span className="bg-primary-foreground inline-block size-2.5 shrink-0 -skew-x-12" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Exemplo de patrocínio ativo (quando o Top 3 já ocupa o hero) */}
      {top3.length > 0 && (
        <section className="section-teal border-border border-t">
          <div className="mx-auto max-w-[1120px] px-6 py-14">
            <div className="grid items-center gap-10 md:grid-cols-[1fr_0.9fr]">
              <div className="reveal reveal-1">
                <Eyebrow>Como um acordo fica na Sponsas</Eyebrow>
                <h2 className="mt-2 text-3xl">Do print de DM a um contrato</h2>
                <p className="text-muted-foreground mt-3 max-w-md">
                  Valor, permuta, duração e entregas — tudo registrado e
                  acompanhado num só lugar.
                </p>
              </div>
              <div className="reveal reveal-2">
                <ExemploPatrocinio />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Post do mês */}
      {postDoMes && postDoMes.athlete && (
        <section className="section-amber border-border border-t">
          <div className="mx-auto max-w-[1120px] px-6 py-14">
            <Eyebrow>Post do mês</Eyebrow>
            <h2 className="mt-2 text-3xl">O conteúdo mais curtido</h2>
            <a
              href={postDoMes.url}
              target="_blank"
              rel="noopener noreferrer"
              className="border-border border-l-primary bg-card hover:border-l-primary/60 mt-6 flex flex-col gap-4 rounded-xl border border-l-3 p-5 transition-colors sm:flex-row sm:items-center"
            >
              {postDoMes.image_url && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={postDoMes.image_url}
                  alt=""
                  className="aspect-square w-full rounded-lg object-cover sm:size-40"
                />
              )}
              <div className="flex flex-1 flex-col gap-2">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={postDoMes.athlete.photo_url}
                    name={postDoMes.athlete.name}
                    className="size-10 text-sm"
                  />
                  <div>
                    <p className="font-semibold">{postDoMes.athlete.name}</p>
                    <p className="text-muted-foreground text-xs">
                      {POST_PLATFORM[postDoMes.platform] ?? postDoMes.platform}
                    </p>
                  </div>
                </div>
                <p className="font-[family-name:var(--font-heading)] text-3xl">
                  {formatCompact(postDoMes.likes)}{" "}
                  <span className="text-muted-foreground text-lg">curtidas</span>
                </p>
                <span className="text-foreground text-sm underline underline-offset-2">
                  Ver post
                </span>
              </div>
            </a>
          </div>
        </section>
      )}

      {/* Como funciona */}
      <section className="section-bege border-border border-t">
        <div className="mx-auto max-w-[1120px] px-6 py-20">
          <div className="flex flex-col items-center text-center">
          <Eyebrow>Da largada à bandeirada</Eyebrow>
          <h2 className="mt-3 max-w-xl text-4xl md:text-5xl">Como funciona</h2>
          <p className="text-muted-foreground mt-3 max-w-xl">
            Três passos para sair da conversa informal e chegar a um
            patrocínio com entregas combinadas e acompanhadas.
          </p>
          </div>
          {/* Pista: a faixa enche e o "carro" anda enquanto a seção passa
              pela tela. Cada passo acende quando a faixa chega nele. */}
          <div className="strip relative mt-14">
            <div
              aria-hidden="true"
              className="absolute top-6 right-[16.66%] left-[16.66%] hidden h-1 md:block"
            >
              <div className="bg-muted absolute inset-0 rounded-full" />
              <div className="strip-fill from-primary absolute inset-0 rounded-full bg-gradient-to-r to-[#ffb08c]" />
              <div className="strip-car absolute top-1/2 -translate-x-1/2 -translate-y-1/2">
                <span className="bg-primary block size-3 rounded-full shadow-[0_0_18px_4px_rgba(255,90,31,0.7)]" />
              </div>
            </div>
            <ol className="grid gap-10 md:grid-cols-3 md:gap-7">
              {[
                {
                  icon: UserRoundPlusIcon,
                  t: "Monte seu perfil",
                  d: "Resultados, categoria, redes sociais e o tipo de entrega que você oferece a um patrocinador.",
                },
                {
                  icon: SearchIcon,
                  t: "Encontre ou seja encontrado",
                  d: "Candidate-se a oportunidades de marcas ou receba propostas diretas — em dinheiro, permuta ou os dois.",
                },
                {
                  icon: PackageCheckIcon,
                  t: "Acompanhe as entregas",
                  d: "Cada patrocínio fechado vira uma lista de entregas, com comprovação e aprovação num só lugar.",
                },
              ].map(({ icon: Icon, t, d }, i) => (
                <li key={t} className="relative flex flex-col items-center text-center">
                  <span
                    data-n={i + 1}
                    className="strip-node bg-primary text-primary-foreground ring-background relative z-10 flex size-12 items-center justify-center rounded-full font-[family-name:var(--font-heading)] text-xl font-bold ring-8"
                  >
                    {i + 1}
                  </span>
                  <div className="bg-card surface border-border mt-6 flex w-full flex-1 flex-col items-center rounded-2xl border p-6">
                    <Icon className="text-primary size-7" strokeWidth={1.75} />
                    <h3 className="mt-3 text-2xl">{t}</h3>
                    <p className="text-muted-foreground mt-2 max-w-xs text-sm leading-relaxed">
                      {d}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div className="mt-10 text-center">
            <Link
              href="/como-funciona"
              className="text-foreground text-sm underline underline-offset-2"
            >
              Ver em detalhe
            </Link>
          </div>
        </div>
      </section>

      {/* Pilotos em destaque */}
      {destaques.length > 0 && (
        <section className="section-primary border-border border-t">
          <div className="mx-auto max-w-[1120px] px-6 py-20">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="text-4xl">Pilotos em destaque</h2>
                <p className="text-muted-foreground mt-3">
                  Perfis prontos para receber propostas.
                </p>
              </div>
              <Link
                href="/pilotos"
                className="text-foreground shrink-0 text-sm underline underline-offset-2"
              >
                Ver todos
              </Link>
            </div>
            <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {destaques.map((p) => (
                <PilotCard key={p.id} pilot={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA final */}
      <section className="cta-atmosphere bg-primary text-primary-foreground relative overflow-hidden">
        <div aria-hidden="true" className="overflow-hidden">
          <div className="checkered checkered-track w-[calc(100%+280px)]" />
        </div>
        <div className="mx-auto flex max-w-[1120px] flex-col items-start gap-6 px-6 py-16 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-4xl md:text-5xl">Comece com o plano gratuito</h2>
            <p className="mt-2 text-sm text-primary-foreground/80">
              Sem cartão. Suba para o PRO quando precisar de mais.
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              asChild
              size="lg"
              className="bg-navy text-navy-foreground hover:bg-navy/90"
            >
              <Link href="/cadastro">Criar conta</Link>
            </Button>
            <Button
              asChild
              size="lg"
              variant="ghost"
              className="text-primary-foreground hover:bg-white/15 hover:text-primary-foreground"
            >
              <Link href="/planos">Ver planos</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

const PODIUM_STYLE: Record<
  number,
  {
    avatar: string;
    ring: string;
    pedestal: string;
    pedestalBg: string;
    medal: string;
  }
> = {
  1: {
    avatar: "size-16 text-sm",
    ring: "ring-amber-300",
    pedestal: "h-16",
    pedestalBg: "from-amber-300/90 to-amber-300/10",
    medal: "🥇",
  },
  2: {
    avatar: "size-12 text-xs",
    ring: "ring-slate-300",
    pedestal: "h-10",
    pedestalBg: "from-slate-300/80 to-slate-300/10",
    medal: "🥈",
  },
  3: {
    avatar: "size-12 text-xs",
    ring: "ring-orange-400",
    pedestal: "h-7",
    pedestalBg: "from-orange-400/80 to-orange-400/10",
    medal: "🥉",
  },
};

function RankPodiumCard({
  top3,
  mes,
}: {
  top3: (PilotCardData & { score: number | null })[];
  mes: string;
}) {
  const ranked = top3.map((p, i) => ({ ...p, place: i + 1 }));
  const order = [2, 1, 3]
    .map((place) => ranked.find((r) => r.place === place))
    .filter((r): r is (typeof ranked)[number] => Boolean(r));

  return (
    <div className="gradient-border bg-navy text-navy-foreground relative overflow-hidden rounded-2xl p-7">
      <div className="bg-primary/25 float-soft pointer-events-none absolute -top-20 -right-14 size-52 rounded-full blur-3xl" />
      <div
        className="float-soft pointer-events-none absolute -bottom-16 -left-10 size-44 rounded-full bg-amber-300/10 blur-3xl"
        style={{ animationDelay: "-3.5s" }}
      />

      <div className="relative flex items-center justify-between">
        <span className="bg-primary/15 text-primary inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold">
          <TrophyIcon className="size-3.5" />
          Rank Sponsas
        </span>
        <span className="text-[11px] text-white/40">Top 3 de {mes}</span>
      </div>

      <div className="relative mt-7 flex items-end justify-center gap-2">
        {order.map((r) => {
          const style = PODIUM_STYLE[r.place];
          // sobe do 3º pro 1º, depois que o verde da largada acende
          const delay = (3 - r.place) * 0.18;
          return (
            <Link
              key={r.id}
              href={`/p/${r.id}`}
              className="group flex flex-1 flex-col items-center gap-2"
            >
              <div
                className="podium-drop flex flex-col items-center gap-2"
                style={{ "--d": `${delay}s` } as React.CSSProperties}
              >
              <span className="text-base leading-none">{style.medal}</span>
              <Avatar
                src={r.photo_url}
                name={r.name}
                tone="primary"
                className={cn(
                  "ring-offset-navy shrink-0 ring-2 ring-offset-2 transition-transform group-hover:-translate-y-1",
                  style.avatar,
                  style.ring,
                )}
              />
              <div className="min-w-0 text-center">
                <p className="max-w-[88px] truncate text-xs font-semibold">
                  {r.name}
                </p>
                <p className="text-[10px] text-white/45">
                  {[modalityLabel(r.modality), tierInfo(r.tier)?.label]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              </div>
              <div
                className={cn(
                  "pedestal w-full rounded-t-md bg-gradient-to-b",
                  style.pedestal,
                  style.pedestalBg,
                )}
                style={{ "--d": `${delay}s` } as React.CSSProperties}
              />
            </Link>
          );
        })}
      </div>

      <p className="relative mt-1 text-center text-[11px] text-white/40">
        Atualizado pelas entregas, engajamento e atividade de cada piloto.
      </p>

      <Link
        href="/rank"
        className="relative mt-4 flex items-center justify-center gap-1.5 rounded-lg border border-white/10 py-2.5 text-sm font-medium text-white/80 transition-colors hover:border-white/25 hover:text-white"
      >
        Ver ranking completo
        <ArrowRightIcon className="size-3.5" />
      </Link>
    </div>
  );
}

/**
 * Árvore de largada da arrancada: pré-stage, stage, âmbar e verde.
 * As luzes acendem em sequência só no carregamento (CSS em globals.css).
 */
function StartTree() {
  return (
    <div
      aria-hidden="true"
      className="relative mt-2 flex shrink-0 gap-1 self-start rounded-2xl border border-white/10 bg-[#0a0f1c] px-1.5 py-2.5 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.03)] sm:gap-1.5 sm:px-2 sm:py-3"
    >
      {[0, 1].map((lane) => (
        <div key={lane} className="flex flex-col items-center gap-1.5 sm:gap-2">
          <span className="flex gap-0.5">
            <span className="tree-light size-1.5 rounded-full sm:size-2" />
            <span className="tree-light size-1.5 rounded-full sm:size-2" />
          </span>
          <span className="flex gap-0.5">
            <span className="tree-light size-1.5 rounded-full sm:size-2" />
            <span className="tree-light size-1.5 rounded-full sm:size-2" />
          </span>
          {[1, 2, 3].map((n) => (
            <span key={n} className="tree-light size-3.5 rounded-full sm:size-5" />
          ))}
          <span data-l="go" className="tree-light size-3.5 rounded-full sm:size-5" />
        </div>
      ))}
      <span className="absolute -bottom-10 left-1/2 h-10 w-px -translate-x-1/2 bg-gradient-to-b from-white/15 to-transparent" />
    </div>
  );
}

function ExemploPatrocinio() {
  return (
    <div className="gradient-border bg-navy text-navy-foreground relative rounded-xl p-7">
      <span className="bg-primary/15 text-primary inline-block rounded-md px-2.5 py-1 text-xs font-semibold">
        Exemplo de patrocínio ativo
      </span>
      <h3 className="mt-4 text-2xl">Óleo Rubra × Larissa Farah</h3>
      <p className="text-sm text-white/60">
        Arrancada · Categoria Pro · 6 meses
      </p>
      <dl className="mt-5 text-sm">
        {[
          ["Valor mensal", "R$ 2.000"],
          ["Permuta", "1 jogo de pneus/etapa"],
          ["Entregas este mês", "3 de 5"],
          ["Rank Sponsas do piloto", "Elite"],
        ].map(([k, v]) => (
          <div
            key={k}
            className="flex justify-between border-t border-white/10 py-3"
          >
            <dt className="text-white/60">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
