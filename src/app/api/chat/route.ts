import { criarProvedorIA, ProvedorHeuristico } from "@/lib/ia";
import { normalizarRequisicao, processarTurno } from "@/lib/servicos/turno";

export async function POST(request: Request) {
  let requisicao;

  try {
    requisicao = normalizarRequisicao(await request.json());
  } catch {
    return Response.json({ erro: "Requisição inválida." }, { status: 400 });
  }

  const provedor = criarProvedorIA();

  try {
    const resposta = await processarTurno(requisicao, provedor);

    return Response.json(resposta);
  } catch (erro) {
    if (provedor.usaModeloExterno) {
      try {
        const resposta = await processarTurno(requisicao, new ProvedorHeuristico());

        return Response.json({
          ...resposta,
          aviso:
            "O modelo em nuvem não respondeu agora. Seguimos com a curadoria local do Tindô.",
        });
      } catch {
        // segue para o erro genérico abaixo
      }
    }

    console.error("Falha ao processar o turno do chat:", erro);

    return Response.json(
      { erro: "Não consegui processar agora. Tente novamente em instantes." },
      { status: 500 },
    );
  }
}
