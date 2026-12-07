"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { StartTreeDisplay, TREE_OFF, type TreeLights } from "@/components/start-tree";

/**
 * Pinheirinho de carregamento entre páginas.
 *
 * Só aparece se a troca de página demorar (> SHOW_AFTER). Aí:
 *   pré-stage → stage → "Espera" (amarelas acesas, pulsando) pelo tempo
 *   que a página levar → página chegou: verde "Vai!" → sai.
 * Navegação rápida não mostra nada (sem piscar a tela à toa).
 *
 * O App Router não tem evento de "começou a navegar", então o início
 * vem de: clique em link interno, voltar/avançar, ou startRouteLoader()
 * (ex.: busca rápida, que navega via router.push). O fim é a mudança de
 * pathname/searchParams.
 */

const START_EVENT = "sponsas:route-start";
const SHOW_AFTER = 350;
const STEP = 380;
const GIVE_UP = 20_000;

export function startRouteLoader() {
  window.dispatchEvent(new Event(START_EVENT));
}

type Phase = "idle" | "prestage" | "stage" | "wait" | "go" | "exit";

const LIGHTS: Record<Phase, TreeLights> = {
  idle: TREE_OFF,
  prestage: { ...TREE_OFF, prestage: true },
  stage: { ...TREE_OFF, prestage: true, stage: true },
  wait: { ...TREE_OFF, amber: [true, true, true] },
  go: { ...TREE_OFF, green: true },
  exit: { ...TREE_OFF, green: true },
};

const LABEL: Record<Phase, string | null> = {
  idle: null,
  prestage: "Pré-stage",
  stage: "Stage",
  wait: "Espera",
  go: "Vai!",
  exit: "Vai!",
};

function isInternalNavClick(e: MouseEvent): boolean {
  if (e.defaultPrevented || e.button !== 0) return false;
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
  const a = (e.target as Element | null)?.closest?.("a");
  if (!a || !a.href) return false;
  if (a.target && a.target !== "_self") return false;
  if (a.hasAttribute("download")) return false;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return false;
  // mesma página (ou só âncora) não navega de verdade
  if (url.pathname === location.pathname && url.search === location.search) return false;
  // a home tem a própria largada (abertura) — não empilhar as duas
  if (url.pathname === "/") return false;
  return true;
}

export function RouteLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [phase, setPhase] = useState<Phase>("idle");
  const pending = useRef(false);
  const shown = useRef(false);
  const timers = useRef<number[]>([]);
  const phaseRef = useRef<Phase>("idle");
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const reset = useCallback(() => {
    clear();
    pending.current = false;
    shown.current = false;
    setPhase("idle");
  }, []);

  const start = useCallback(() => {
    if (pending.current) return;
    clear();
    pending.current = true;
    shown.current = false;
    later(() => {
      shown.current = true;
      setPhase("prestage");
    }, SHOW_AFTER);
    later(() => setPhase("stage"), SHOW_AFTER + STEP);
    later(() => setPhase("wait"), SHOW_AFTER + STEP * 2);
    // rede caiu / algo travou: não deixa a tela presa pra sempre
    later(reset, GIVE_UP);
  }, [reset]);

  // início da navegação
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (isInternalNavClick(e)) start();
    };
    document.addEventListener("click", onClick, true);
    const onPop = () => {
      if (location.pathname !== "/") start();
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener(START_EVENT, start);
    return () => {
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener(START_EVENT, start);
    };
  }, [start]);

  // fim: a URL mudou = a página nova chegou
  const url = `${pathname}?${searchParams.toString()}`;
  useEffect(() => {
    if (!pending.current) return;
    pending.current = false;
    clear();
    if (!shown.current) {
      // foi rápido: nunca apareceu, nada a fazer
      setPhase("idle");
      return;
    }
    // Sempre passa pelo "Espera" antes do verde, como na pista: se a
    // página chegou ainda no pré-stage/stage, as amarelas acendem rápido.
    const skipped = phaseRef.current !== "wait";
    const greenAt = skipped ? 420 : 0;
    if (skipped) setPhase("wait");
    later(() => setPhase("go"), greenAt);
    later(() => setPhase("exit"), greenAt + 420);
    later(() => {
      shown.current = false;
      setPhase("idle");
    }, greenAt + 420 + 450);
  }, [url]);

  useEffect(() => clear, []);

  if (phase === "idle") return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "route-loader fixed inset-0 z-[80] flex items-center justify-center",
        phase === "wait" && "tree-wait",
        phase === "exit" && "route-loader-exit",
      )}
    >
      <span className="sr-only">
        {phase === "go" || phase === "exit" ? "Página carregada" : "Carregando a página"}
      </span>
      <div className="bg-navy/80 absolute inset-0 backdrop-blur-md" />
      <div
        className={cn(
          "pointer-events-none absolute inset-0 transition-opacity duration-300",
          phase === "go" || phase === "exit" ? "opacity-100" : "opacity-0",
        )}
        style={{
          background:
            "radial-gradient(50vmax 50vmax at 50% 50%, rgba(52,211,153,0.14), transparent 60%)",
        }}
      />
      <div className="route-loader-panel relative" aria-hidden="true">
        <StartTreeDisplay size="md" lights={LIGHTS[phase]} label={LABEL[phase]} />
      </div>
    </div>
  );
}
