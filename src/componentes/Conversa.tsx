"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

import { CartaoRecomendacao } from "@/componentes/CartaoRecomendacao";
import { MarcaTindo } from "@/componentes/MarcaTindo";
import { MENSAGEM_ABERTURA, montarPergunta } from "@/lib/dominio/perguntas";
import { criarPerfilVazio, quantidadeTratada, resumoOrcamento, ROTEIRO_ESSENCIAL } from "@/lib/dominio/perfil";
import type {
  AcaoRefinamento,
  CampoPerfil,
  EtapaConversa,
  Mensagem,
  PapelMensagem,
  Pergunta,
  PerfilPresenteado,
  RecomendacaoPresente,
  RequisicaoChat,
  RespostaChat,
} from "@/lib/dominio/tipos";

const PERFIL_INICIAL = criarPerfilVazio();
const PERGUNTA_INICIAL = montarPergunta("relacao", PERFIL_INICIAL);

const MENSAGEM_INICIAL: Mensagem = {
  id: "abertura",
  papel: "assistente",
  texto: `${MENSAGEM_ABERTURA} ${PERGUNTA_INICIAL.texto}`,
  criadaEm: "1970-01-01T00:00:00.000Z",
};

const ACOES_REFINAMENTO: { acao: AcaoRefinamento; rotulo: string }[] = [
  { acao: "mais-criativo", rotulo: "Mais criativo" },
  { acao: "gastar-menos", rotulo: "Gastar menos" },
  { acao: "mais-sofisticado", rotulo: "Mais sofisticado" },
  { acao: "surpreenda", rotulo: "Me surpreenda" },
  { acao: "outras-opcoes", rotulo: "Outras opções" },
];

function novaMensagem(papel: PapelMensagem, texto: string): Mensagem {
  return {
    id: crypto.randomUUID(),
    papel,
    texto,
    criadaEm: new Date().toISOString(),
  };
}

function resumirPerfil(perfil: PerfilPresenteado): string {
  const partes = [
    perfil.relacao,
    perfil.ocasiao,
    perfil.orcamentoMax !== null || perfil.orcamentoMin !== null ? resumoOrcamento(perfil) : null,
    perfil.interesses.length > 0 ? `gosta de ${perfil.interesses.slice(0, 3).join(", ")}` : null,
  ].filter((parte): parte is string => Boolean(parte));

  return partes.join(" · ");
}

interface OpcoesEnvio {
  campo?: CampoPerfil | null;
  acao?: AcaoRefinamento | null;
  ideias?: string[];
}

export function Conversa() {
  const [mensagens, setMensagens] = useState<Mensagem[]>([MENSAGEM_INICIAL]);
  const [perfil, setPerfil] = useState<PerfilPresenteado>(PERFIL_INICIAL);
  const [pergunta, setPergunta] = useState<Pergunta | null>(PERGUNTA_INICIAL);
  const [recomendacoes, setRecomendacoes] = useState<RecomendacaoPresente[]>([]);
  const [ideiasAnteriores, setIdeiasAnteriores] = useState<string[]>([]);
  const [etapa, setEtapa] = useState<EtapaConversa>("coletando");
  const [curtidas, setCurtidas] = useState<string[]>([]);
  const [aviso, setAviso] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [texto, setTexto] = useState("");
  const [selecionadas, setSelecionadas] = useState<string[]>([]);
  const fimRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    fimRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [mensagens, recomendacoes, carregando]);

  const enviar = useCallback(
    async (conteudo: string, opcoes: OpcoesEnvio = {}) => {
      if (carregando) {
        return;
      }

      const limpo = conteudo.trim();
      const mensagemUsuario = limpo.length > 0 ? novaMensagem("usuario", limpo) : null;
      const historico = mensagemUsuario ? [...mensagens, mensagemUsuario] : mensagens;

      if (mensagemUsuario) {
        setMensagens(historico);
      }

      setCarregando(true);
      setAviso(null);

      const requisicao: RequisicaoChat = {
        mensagens: historico,
        perfil,
        campoRespondido: opcoes.campo ?? null,
        acao: opcoes.acao ?? null,
        ideiasAnteriores: opcoes.ideias ?? ideiasAnteriores,
      };

      try {
        const resposta = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(requisicao),
        });

        if (!resposta.ok) {
          throw new Error("Falha na resposta do servidor.");
        }

        const dados = (await resposta.json()) as RespostaChat;

        setPerfil(dados.perfil);
        setMensagens((anteriores) => [...anteriores, dados.mensagem]);
        setPergunta(dados.pergunta);
        setSelecionadas([]);
        setRecomendacoes(dados.recomendacoes);
        setIdeiasAnteriores(dados.recomendacoes.map((item) => item.nome));
        setEtapa(dados.etapa);
        setAviso(dados.aviso);
      } catch {
        setAviso("Não consegui falar com o servidor agora. Tente enviar de novo em instantes.");
      } finally {
        setCarregando(false);
        setTexto("");
      }
    },
    [carregando, ideiasAnteriores, mensagens, perfil],
  );

  const responder = useCallback(
    (valor: string) => {
      enviar(valor, { campo: pergunta?.campo ?? "observacoes" });
    },
    [enviar, pergunta],
  );

  const alternarSugestao = useCallback((valor: string) => {
    setSelecionadas((anteriores) =>
      anteriores.includes(valor)
        ? anteriores.filter((item) => item !== valor)
        : [...anteriores, valor],
    );
  }, []);

  const confirmarSugestoes = useCallback(() => {
    if (selecionadas.length === 0) {
      return;
    }

    responder(selecionadas.join(", "));
  }, [responder, selecionadas]);

  const acaoRefinamento = useCallback(
    (acao: AcaoRefinamento, ideias?: string[]) => {
      enviar("", { acao, ideias });
    },
    [enviar],
  );

  const recusar = useCallback(
    (id: string) => {
      const alvo = recomendacoes.find((item) => item.id === id);

      // Some com o cartão na hora, para a pessoa ver que o toque funcionou.
      setRecomendacoes((anteriores) => anteriores.filter((item) => item.id !== id));

      acaoRefinamento("nao-combina", alvo ? [...ideiasAnteriores, alvo.nome] : undefined);
    },
    [acaoRefinamento, ideiasAnteriores, recomendacoes],
  );

  const tratarEnvio = useCallback(
    (evento: FormEvent<HTMLFormElement>) => {
      evento.preventDefault();

      if (texto.trim().length === 0) {
        return;
      }

      enviar(texto, { campo: pergunta?.campo ?? "observacoes" });
    },
    [enviar, pergunta, texto],
  );

  const alternarCurtida = useCallback((id: string) => {
    setCurtidas((anteriores) =>
      anteriores.includes(id) ? anteriores.filter((item) => item !== id) : [...anteriores, id],
    );
  }, []);

  const tratados = quantidadeTratada(perfil);
  const total = ROTEIRO_ESSENCIAL.length;
  const progresso = Math.round((tratados / total) * 100);

  return (
    <div className="overflow-hidden rounded-amplo border border-borda bg-superficie shadow-media">
      <div className="flex items-center gap-3 border-b border-borda bg-superficie-suave px-4 py-3 sm:px-6">
        <span className="flex h-9 w-9 items-center justify-center rounded-redondo bg-primaria text-primaria-contraste">
          <MarcaTindo className="h-5 w-5" />
        </span>
        <div className="min-w-0">
          <p className="font-display text-base leading-tight text-tinta">Conversa com o Tindô</p>
          <p className="truncate text-xs text-tinta-suave">
            {etapa === "coletando"
              ? `Entendendo o presente · ${tratados} de ${total}`
              : "Sugestões prontas para você"}
          </p>
        </div>
        <div className="ml-auto hidden w-32 shrink-0 sm:block">
          <div className="h-1.5 w-full overflow-hidden rounded-redondo bg-superficie">
            <div
              className="h-full rounded-redondo bg-acento transition-all duration-500"
              style={{ width: `${progresso}%` }}
            />
          </div>
        </div>
      </div>

      <div ref={fimRef} className="flex max-h-[34rem] flex-col gap-4 overflow-y-auto px-4 py-5 sm:px-6">
        {mensagens.map((mensagem) => (
          <BolhaMensagem key={mensagem.id} mensagem={mensagem} />
        ))}

        {recomendacoes.length > 0 ? (
          <div className="flex flex-col gap-3">
            {resumirPerfil(perfil).length > 0 ? (
              <p className="text-xs uppercase tracking-wide text-tinta-tenue">
                Base: {resumirPerfil(perfil)}
              </p>
            ) : null}
            <div className="grid gap-3 sm:grid-cols-2">
              {recomendacoes.map((item) => (
                <CartaoRecomendacao
                  key={item.id}
                  recomendacao={item}
                  curtida={curtidas.includes(item.id)}
                  desabilitado={carregando}
                  onGostei={alternarCurtida}
                  onNaoCombina={recusar}
                />
              ))}
            </div>
          </div>
        ) : null}

        {carregando ? (
          <div className="flex justify-start">
            <div className="flex items-center gap-1.5 rounded-confortavel rounded-bl-sm border border-borda bg-superficie-suave px-4 py-3">
              {[0, 1, 2].map((indice) => (
                <span
                  key={indice}
                  className="h-1.5 w-1.5 animate-pulsar rounded-redondo bg-tinta-tenue"
                  style={{ animationDelay: `${indice * 0.15}s` }}
                />
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 border-t border-borda bg-superficie px-4 py-4 sm:px-6">
        {aviso ? (
          <p className="rounded-suave bg-destaque-suave px-3 py-2 text-xs leading-relaxed text-destaque">
            {aviso}
          </p>
        ) : null}

        {pergunta && pergunta.sugestoes.length > 0 && !carregando ? (
          <div className="flex flex-col gap-2">
            <span className="text-xs text-tinta-suave">
              Pode escolher mais de uma — toque para marcar e confirme.
            </span>
            <div className="flex flex-wrap gap-2">
              {pergunta.sugestoes.map((sugestao) => {
                const ativa = selecionadas.includes(sugestao.valor);

                return (
                  <button
                    key={sugestao.rotulo}
                    type="button"
                    aria-pressed={ativa}
                    onClick={() => alternarSugestao(sugestao.valor)}
                    className={
                      ativa
                        ? "rounded-redondo border border-primaria bg-primaria-suave px-3 py-1.5 text-sm font-medium text-primaria-escura transition"
                        : "rounded-redondo border border-borda-forte bg-superficie px-3 py-1.5 text-sm text-tinta transition hover:border-primaria hover:bg-primaria-suave hover:text-primaria-escura"
                    }
                  >
                    {sugestao.rotulo}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={confirmarSugestoes}
                disabled={selecionadas.length === 0}
                className="rounded-redondo bg-primaria px-3.5 py-1.5 text-sm font-semibold text-primaria-contraste transition hover:bg-primaria-escura disabled:cursor-not-allowed disabled:opacity-50"
              >
                {selecionadas.length > 1 ? `Confirmar (${selecionadas.length})` : "Confirmar"}
              </button>
            </div>
          </div>
        ) : null}

        {recomendacoes.length > 0 && !carregando ? (
          <div className="flex flex-wrap gap-2">
            {ACOES_REFINAMENTO.map((item) => (
              <button
                key={item.acao}
                type="button"
                onClick={() => acaoRefinamento(item.acao)}
                className="rounded-redondo bg-acento-suave px-3 py-1.5 text-sm font-medium text-acento transition hover:bg-acento hover:text-acento-contraste"
              >
                {item.rotulo}
              </button>
            ))}
          </div>
        ) : null}

        <form onSubmit={tratarEnvio} className="flex items-center gap-2">
          <input
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            disabled={carregando}
            placeholder={
              etapa === "coletando"
                ? "Escreva sua resposta..."
                : "Quer ajustar algo? Conte mais detalhes..."
            }
            aria-label="Mensagem para o Tindô"
            className="min-w-0 flex-1 rounded-redondo border border-borda-forte bg-superficie px-4 py-3 text-sm text-tinta outline-none transition placeholder:text-tinta-tenue focus:border-primaria disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={carregando || texto.trim().length === 0}
            className="rounded-redondo bg-primaria px-5 py-3 text-sm font-semibold text-primaria-contraste transition hover:bg-primaria-escura disabled:cursor-not-allowed disabled:opacity-50"
          >
            Enviar
          </button>
        </form>
      </div>
    </div>
  );
}

function BolhaMensagem({ mensagem }: { mensagem: Mensagem }) {
  const ehUsuario = mensagem.papel === "usuario";

  return (
    <div className={ehUsuario ? "flex justify-end" : "flex justify-start"}>
      <p
        className={
          ehUsuario
            ? "animate-surgir max-w-[85%] rounded-confortavel rounded-br-sm bg-primaria px-4 py-2.5 text-sm leading-relaxed text-primaria-contraste shadow-suave"
            : "animate-surgir max-w-[85%] rounded-confortavel rounded-bl-sm border border-borda bg-superficie-suave px-4 py-2.5 text-sm leading-relaxed text-tinta"
        }
      >
        {mensagem.texto}
      </p>
    </div>
  );
}
