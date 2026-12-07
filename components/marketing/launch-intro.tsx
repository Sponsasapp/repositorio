"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { StartTreeDisplay } from "@/components/start-tree";

/**
 * Abertura da home: árvore de largada da arrancada em tela cheia.
 *
 *   pré-stage (par branco) → stage (par branco) → brancas apagam,
 *   amarelas descem em cascata ("Espera") → verde ("Vai!") →
 *   a abertura sai pra cima e a home larga por baixo.
 *
 * Toca 1x por sessão. Clique/tecla pula. Quem pede "reduzir movimento"
 * nem vê. O script inline decide ANTES da pintura (sem piscar a
 * abertura em quem já viu); o CSS só mostra com html[data-intro=play].
 */

const KEY = "sponsas:intro";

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

const TIMELINE: [Phase, number][] = [
  ["prestage", 350],
  ["stage", 1000],
  ["amber1", 1650],
  ["amber2", 1800],
  ["amber3", 1950],
  ["go", 2450],
  ["exit", 2850],
  ["done", 3550],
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

/** Roda antes da pintura: decide se a abertura toca. */
export const INTRO_DECIDE_SCRIPT = `(function(){try{var d=document.documentElement;var r=window.matchMedia('(prefers-reduced-motion: reduce)').matches;d.dataset.intro=(r||sessionStorage.getItem('${KEY}'))?'skip':'play';}catch(e){document.documentElement.dataset.intro='skip';}})();`;

export function LaunchIntro() {
  const [phase, setPhase] = useState<Phase>("off");
  const timers = useRef<number[]>([]);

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

  useEffect(() => {
    const root = document.documentElement;
    if (root.dataset.intro !== "play") {
      release();
      return;
    }
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {}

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
