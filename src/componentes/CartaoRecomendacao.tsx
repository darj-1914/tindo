"use client";

import { useState } from "react";

import { faixaDePrecoTexto } from "@/lib/dominio/perfil";
import { ROTULO_SELO } from "@/lib/dominio/recomendacao";
import type { RecomendacaoPresente, TipoIdeia } from "@/lib/dominio/tipos";

const ROTULO_TIPO: Record<TipoIdeia, string> = {
  produto: "Produto",
  experiencia: "Experiência",
  servico: "Serviço",
  personalizado: "Personalizado",
};

interface Props {
  recomendacao: RecomendacaoPresente;
  curtida: boolean;
  desabilitado?: boolean;
  onGostei: (id: string) => void;
  onNaoCombina: (id: string) => void;
}

export function CartaoRecomendacao({
  recomendacao,
  curtida,
  desabilitado = false,
  onGostei,
  onNaoCombina,
}: Props) {
  const [opcoesAbertas, setOpcoesAbertas] = useState(false);
  const compatibilidade = Math.round(recomendacao.pontuacaoFinal);
  const temOpcoes = recomendacao.opcoesBusca.length > 0;

  return (
    <article className="animate-surgir flex h-full flex-col gap-4 rounded-confortavel border border-borda bg-superficie p-5 shadow-suave transition hover:-translate-y-0.5 hover:shadow-media">
      <div className="flex flex-wrap items-center gap-2">
        {recomendacao.selos.map((selo) => (
          <span
            key={selo}
            className="rounded-redondo bg-destaque-suave px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-destaque"
          >
            {ROTULO_SELO[selo]}
          </span>
        ))}
        <span className="ml-auto rounded-redondo border border-borda px-2.5 py-1 text-[11px] font-semibold text-acento">
          {ROTULO_TIPO[recomendacao.tipo]}
        </span>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="font-display text-lg leading-snug text-tinta">{recomendacao.nome}</h3>
        <p className="text-sm leading-relaxed text-tinta-suave">{recomendacao.descricao}</p>
      </div>

      <p className="rounded-suave border-l-2 border-primaria bg-primaria-suave px-3 py-2 text-sm leading-relaxed text-tinta">
        {recomendacao.justificativa}
      </p>

      <div className="mt-auto flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="font-semibold text-tinta">
            {faixaDePrecoTexto(recomendacao.precoMin, recomendacao.precoMax)}
          </span>
          <span className="text-tinta-tenue">{compatibilidade}% de compatibilidade</span>
        </div>

        <div className="h-1.5 w-full overflow-hidden rounded-redondo bg-superficie-suave">
          <div
            className="h-full rounded-redondo bg-primaria"
            style={{ width: `${compatibilidade}%` }}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onGostei(recomendacao.id)}
            disabled={desabilitado}
            aria-pressed={curtida}
            className={
              curtida
                ? "rounded-redondo bg-acento px-3.5 py-2 text-sm font-medium text-acento-contraste transition disabled:cursor-not-allowed disabled:opacity-60"
                : "rounded-redondo border border-borda-forte px-3.5 py-2 text-sm font-medium text-tinta transition hover:border-acento hover:text-acento disabled:cursor-not-allowed disabled:opacity-60"
            }
          >
            {curtida ? "Salvo nos favoritos" : "Gostei"}
          </button>
          <button
            type="button"
            onClick={() => onNaoCombina(recomendacao.id)}
            disabled={desabilitado}
            className="rounded-redondo border border-borda-forte px-3.5 py-2 text-sm font-medium text-tinta-suave transition hover:border-primaria hover:text-primaria-escura disabled:cursor-not-allowed disabled:opacity-60"
          >
            Não combina
          </button>
          <button
            type="button"
            onClick={() => setOpcoesAbertas((valor) => !valor)}
            disabled={desabilitado || !temOpcoes}
            aria-expanded={opcoesAbertas}
            className="rounded-redondo bg-invertido px-3.5 py-2 text-sm font-medium text-invertido-contraste transition hover:bg-primaria-escura disabled:cursor-not-allowed disabled:opacity-60"
          >
            {opcoesAbertas ? "Fechar opções" : "Onde encontrar"}
          </button>
        </div>

        {opcoesAbertas && temOpcoes ? (
          <div className="flex flex-col gap-2 rounded-suave border border-borda bg-superficie-suave p-3">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-tinta-tenue">
              Buscar em
            </span>
            <div className="flex flex-wrap gap-2">
              {recomendacao.opcoesBusca.map((opcao) => (
                <a
                  key={opcao.rotulo}
                  href={opcao.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-redondo border border-borda-forte bg-superficie px-3 py-1.5 text-sm text-tinta transition hover:border-primaria hover:text-primaria-escura"
                >
                  {opcao.rotulo}
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </article>
  );
}
