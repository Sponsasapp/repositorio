"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { StartTreeDisplay } from "@/components/start-tree";

/**
 * Abertura da home: árvore de largada da arrancada em tela cheia.
 *
 *   pré-stage (par branco) → stage (par branco) → brancas apagam,
 *   amarelas descem em cascata ("Espera") → verde ("Vai!") →
 *   a abertura sai pra cima e a home larga por baixo.
 *
 * Toca TODA vez que a home abre (pedido do dono), inclusive voltando
 * pelo menu/logo. Clique/tecla pula. Quem pede "reduzir movimento" nem
 * vê. O script inline marca html[data-intro=play] antes da primeira
 * pintura; em navegação interna o useLayoutEffect faz o mesmo antes de
 * pintar. A home fica pausada (sem .go) até a abertura liberar.
 */

// fase → o que está aceso
type Phase =
  | "off"
  | "prestage"
  | "stage"
  | "amber1"
  | "amber2"
  | "amber3"
  | "go"
  | "exit"
  | "done";

// ~4,7 s do começo até a home aparecer — devagar o bastante pra ler
const TIMELINE: [Phase, number][] = [
  ["prestage", 500],
  ["stage", 1300],
  ["amber1", 2100],
  ["amber2", 2350],
  ["amber3", 2600],
  ["go", 3250],
  ["exit", 3950],
  ["done", 4700],
];

const LABEL: Partial<Record<Phase, string>> = {
  prestage: "Pré-stage",
  stage: "Stage",
  amber1: "Espera",
  amber2: "Espera",
  amber3: "Espera",
  go: "Vai!",
  exit: "Vai!",
};

const ORDER: Phase[] = ["off", "prestage", "stage", "amber1", "amber2", "amber3", "go", "exit", "done"];
const reached = (p: Phase, target: Phase) => ORDER.indexOf(p) >= ORDER.indexOf(target);

/**
 * Roda antes da primeira pintura: decide se a abertura toca e tira o
 * .go (home pausada). Rede de segurança: se o JS do React não subir,
 * libera a home sozinho em 7 s.
 */
export const INTRO_DECIDE_SCRIPT = `(function(){var d=document.documentElement;try{var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;d.dataset.intro=r?'skip':'play';if(!r)d.classList.remove('go');}catch(e){d.dataset.intro='skip';}setTimeout(function(){d.classList.add('go');if(d.dataset.intro==='play')d.dataset.intro='skip';},7000);})();`;

// useLayoutEffect só existe no navegador; no servidor vira no-op
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function LaunchIntro() {
  const [phase, setPhase] = useState<Phase>("off");
  const timers = useRef<number[]>([]);
  const mounted = useRef(false);

  const release = useCallback(() => {
    document.documentElement.classList.add("go");
  }, []);

  const finish = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setPhase("exit");
    release();
    timers.current.push(
      window.setTimeout(() => {
        setPhase("done");
        document.documentElement.dataset.intro = "skip";
      }, 700),
    );
  }, [release]);

  // Antes de pintar: decide tocar ou não (vale também pra navegação interna)
  useIsoLayoutEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      root.dataset.intro = "skip";
      root.classList.add("go");
      return;
    }
    root.dataset.intro = "play";
    root.classList.remove("go");
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    mounted.current = true;
    if (root.dataset.intro !== "play") {
      release();
      return;
    }

    for (const [p, at] of TIMELINE) {
      timers.current.push(
        window.setTimeout(() => {
          setPhase(p);
          if (p === "exit") release();
          if (p === "done") root.dataset.intro = "skip";
        }, at),
      );
    }

    const skip = () => finish();
    window.addEventListener("keydown", skip, { once: true });
    const list = timers.current;
    return () => {
      list.forEach(clearTimeout);
      window.removeEventListener("keydown", skip);
      // saiu da home no meio da abertura: nunca deixar a tela travada.
      // Adiado 1 tick: no modo estrito do React (dev) o efeito desmonta e
      // remonta na hora — aí ele já voltou e não deve liberar nada.
      mounted.current = false;
      window.setTimeout(() => {
        if (mounted.current) return;
        root.dataset.intro = "skip";
        root.classList.add("go");
      }, 0);
    };
  }, [finish, release]);

  if (phase === "done") return null;

  const whitesOn = (row: "prestage" | "stage") =>
    reached(phase, row) && !reached(phase, "amber1");
  const amberOn = (n: 1 | 2 | 3) =>
    reached(phase, `amber${n}` as Phase) && !reached(phase, "go");
  const greenOn = reached(phase, "go");
  const label = LABEL[phase];

  return (
    <div
      aria-hidden="true"
      onClick={finish}
      data-phase={phase}
      className={cn(
        "launch-intro bg-navy fixed inset-0 z-[90] cursor-pointer items-center justify-center",
        phase === "exit" && "launch-intro-exit",
      )}
    >
      {/* brilho do verde enchendo a tela no instante da largada */}
      <div
        className={cn(
          "pointer-events-none absolute inset-0 transition-opacity duration-300",
          greenOn ? "opacity-100" : "opacity-0",
        )}
        style={{
          background:
            "radial-gradient(60vmax 60vmax at 50% 55%, rgba(52,211,153,0.16), transparent 60%)",
        }}
      />

      <StartTreeDisplay
        label={label}
        lights={{
          prestage: whitesOn("prestage"),
          stage: whitesOn("stage"),
          amber: [amberOn(1), amberOn(2), amberOn(3)],
          green: greenOn,
        }}
      />

      <p className="absolute bottom-8 left-1/2 -translate-x-1/2 text-xs text-white/35">
        Clique para pular
      </p>
    </div>
  );
}
