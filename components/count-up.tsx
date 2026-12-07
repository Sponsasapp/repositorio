"use client";

import { useEffect, useRef, useState } from "react";

const brl = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});
const int = new Intl.NumberFormat("pt-BR");

/**
 * Número que "conta" do zero até o valor quando aparece (KPI, pontos).
 * Renderiza o valor final no servidor (sem pulo pra quem não tem JS,
 * leitor de tela lê o número certo); a contagem é só visual.
 */
export function CountUp({
  value,
  format = "int",
  duration = 900,
  className,
}: {
  value: number;
  format?: "int" | "brl";
  duration?: number;
  className?: string;
}) {
  const fmt = (n: number) => (format === "brl" ? brl.format(n) : int.format(Math.round(n)));
  const [shown, setShown] = useState(value);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (value === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const el = ref.current;
    if (!el) return;

    let raf = 0;
    const run = () => {
      const start = performance.now();
      const tick = (now: number) => {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 4); // ease-out quart
        setShown(value * eased);
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      setShown(0);
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          io.disconnect();
          run();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  return (
    <span ref={ref} className={`num ${className ?? ""}`} aria-label={fmt(value)}>
      <span aria-hidden="true">{fmt(shown)}</span>
    </span>
  );
}
