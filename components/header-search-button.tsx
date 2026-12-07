"use client";

import { SearchIcon } from "lucide-react";
import { openCommandPalette } from "@/components/command-palette";

/** Atalho da busca rápida no header (celular, onde não há sidebar). */
export function HeaderSearchButton() {
  return (
    <button
      type="button"
      onClick={openCommandPalette}
      aria-label="Buscar no app"
      className="text-muted-foreground hover:bg-accent hover:text-foreground ml-auto flex size-10 items-center justify-center rounded-md transition-colors md:hidden"
    >
      <SearchIcon className="size-5" />
    </button>
  );
}
