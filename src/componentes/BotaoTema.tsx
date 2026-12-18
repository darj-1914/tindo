"use client";

import { useCallback, useSyncExternalStore } from "react";

export const CHAVE_TEMA = "tindo-tema";

const EVENTO_TEMA = "tindo-tema-alterado";

function assinar(notificar: () => void) {
  window.addEventListener(EVENTO_TEMA, notificar);

  return () => window.removeEventListener(EVENTO_TEMA, notificar);
}

function lerEscuro(): boolean {
  return document.documentElement.classList.contains("dark");
}

function lerEscuroNoServidor(): boolean {
  return false;
}

export function BotaoTema({ className }: { className?: string }) {
  const escuro = useSyncExternalStore(assinar, lerEscuro, lerEscuroNoServidor);

  const alternar = useCallback(() => {
    const novo = !document.documentElement.classList.contains("dark");

    document.documentElement.classList.toggle("dark", novo);

    try {
      window.localStorage.setItem(CHAVE_TEMA, novo ? "escuro" : "claro");
    } catch {
      // armazenamento indisponível: a preferência vale só nesta sessão
    }

    window.dispatchEvent(new Event(EVENTO_TEMA));
  }, []);

  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={escuro ? "Ativar tema claro" : "Ativar tema escuro"}
      title={escuro ? "Tema claro" : "Tema escuro"}
      className={
        className ??
        "flex h-9 w-9 items-center justify-center rounded-redondo border border-borda-forte bg-superficie text-tinta-suave transition hover:border-primaria hover:text-primaria-escura"
      }
    >
      {escuro ? (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
          <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.6" />
          <path
            d="M12 2.5v2.2M12 19.3v2.2M4.5 12H2.3M21.7 12h-2.2M6.3 6.3 4.8 4.8M19.2 19.2l-1.5-1.5M17.7 6.3l1.5-1.5M4.8 19.2l1.5-1.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
          <path
            d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.5 8.5 0 1 0 20 14.2z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </button>
  );
}
