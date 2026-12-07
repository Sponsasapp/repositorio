import { cn } from "@/lib/utils";

export type TreeLights = {
  prestage: boolean;
  stage: boolean;
  amber: [boolean, boolean, boolean];
  green: boolean;
};

export const TREE_OFF: TreeLights = {
  prestage: false,
  stage: false,
  amber: [false, false, false],
  green: false,
};

/**
 * Pinheirinho (árvore de largada) com a legenda ao lado. Só desenha —
 * quem decide o que acende é a abertura da home (launch-intro) e o
 * carregamento entre páginas (route-loader). Estilos em globals.css
 * (.intro-bulb / .intro-label).
 */
export function StartTreeDisplay({
  lights,
  label,
  size = "lg",
}: {
  lights: TreeLights;
  label?: string | null;
  size?: "lg" | "md";
}) {
  const md = size === "md";
  return (
    // grade de 2 colunas: a árvore não anda quando a legenda muda de tamanho
    <div
      className={cn(
        "relative grid grid-cols-2 items-center",
        md ? "w-[min(94vw,520px)] gap-5 sm:gap-8" : "w-[min(94vw,760px)] gap-5 sm:gap-12",
      )}
    >
      <div
        className={cn(
          "intro-tree relative flex justify-self-end border border-white/10 bg-[#070b15] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.05)]",
          md
            ? "gap-2.5 rounded-[22px] px-3 py-4"
            : "gap-3 rounded-[28px] px-4 py-5 sm:gap-4 sm:px-5 sm:py-6",
        )}
      >
        {[0, 1].map((lane) => (
          <div
            key={lane}
            className={cn("flex flex-col items-center", md ? "gap-2" : "gap-2.5 sm:gap-3")}
          >
            <div className="flex gap-1.5">
              <Bulb md={md} small color="white" on={lights.prestage} />
              <Bulb md={md} small color="white" on={lights.prestage} />
            </div>
            <div className="flex gap-1.5">
              <Bulb md={md} small color="white" on={lights.stage} />
              <Bulb md={md} small color="white" on={lights.stage} />
            </div>
            <span className="h-1" />
            {lights.amber.map((on, i) => (
              <Bulb key={i} md={md} color="amber" on={on} />
            ))}
            <Bulb md={md} color="green" on={lights.green} />
          </div>
        ))}
      </div>

      <div className="justify-self-start">
        {label && (
          <p
            key={label}
            className={cn(
              "intro-label font-[family-name:var(--font-heading)] leading-none font-extrabold whitespace-nowrap uppercase",
              md ? "text-[clamp(1.75rem,7vw,3.75rem)]" : "text-[clamp(2rem,8.5vw,6rem)]",
              label === "Vai!" ? "text-success" : "text-white",
            )}
          >
            {label}
          </p>
        )}
      </div>
    </div>
  );
}

function Bulb({
  on,
  color,
  small,
  md,
}: {
  on: boolean;
  color: "white" | "amber" | "green";
  small?: boolean;
  md?: boolean;
}) {
  const sizeCls = small
    ? md
      ? "size-3"
      : "size-4 sm:size-5"
    : md
      ? "size-7 sm:size-8"
      : "size-9 sm:size-12";
  return (
    <span
      data-on={on}
      data-color={color}
      className={cn("intro-bulb block rounded-full", sizeCls)}
    />
  );
}
