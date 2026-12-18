import { BotaoTema } from "@/componentes/BotaoTema";
import { Conversa } from "@/componentes/Conversa";
import { MarcaTindo } from "@/componentes/MarcaTindo";

const PASSOS = [
  {
    titulo: "Conte sobre a pessoa",
    texto:
      "Quem é, qual é a ocasião e o que ela curte. Bastam algumas respostas rápidas, no seu ritmo.",
  },
  {
    titulo: "Defina o orçamento",
    texto:
      "Diga quanto pretende investir. O Tindô respeita o limite e prioriza o que faz sentido para você.",
  },
  {
    titulo: "Receba ideias explicadas",
    texto:
      "Cada sugestão vem com o motivo de combinar com a pessoa — nada de lista genérica.",
  },
];

const DIFERENCIAIS = [
  {
    titulo: "Mostra o porquê",
    texto:
      "Toda ideia cita o que você contou sobre a pessoa. Você entende a lógica antes de escolher.",
  },
  {
    titulo: "Foge do óbvio",
    texto:
      "Perfume e chocolate só aparecem se forem, de fato, a melhor escolha. A curadoria busca o diferente.",
  },
  {
    titulo: "Ajusta em um toque",
    texto:
      "Quer mais criativo, mais em conta ou mais sofisticado? O refinamento recalibra as sugestões na hora.",
  },
  {
    titulo: "Sem cadastro",
    texto:
      "Você conversa e recebe ideias na hora. Nesta versão, nada do que você conta fica guardado.",
  },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b border-borda bg-fundo/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 py-3 sm:px-6">
          <a href="#topo" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-redondo bg-primaria text-primaria-contraste">
              <MarcaTindo className="h-5 w-5" />
            </span>
            <span className="font-display text-xl text-tinta">Tindô</span>
          </a>
          <nav className="ml-auto hidden items-center gap-6 text-sm text-tinta-suave sm:flex">
            <a className="transition hover:text-primaria-escura" href="#como-funciona">
              Como funciona
            </a>
            <a className="transition hover:text-primaria-escura" href="#porque">
              Por que Tindô
            </a>
          </nav>
          <div className="ml-auto flex items-center gap-2 sm:ml-0">
            <BotaoTema />
            <a
              href="#conversa"
              className="rounded-redondo bg-primaria px-4 py-2 text-sm font-semibold text-primaria-contraste transition hover:bg-primaria-escura"
            >
              Começar
            </a>
          </div>
        </div>
      </header>

      <main id="topo" className="flex flex-1 flex-col">
        <section className="relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primaria-suave blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -left-24 top-32 h-64 w-64 rounded-full bg-acento-suave blur-3xl"
          />
          <div className="relative mx-auto flex w-full max-w-5xl flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-24">
            <span className="rounded-redondo border border-borda-forte bg-superficie px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-acento">
              Presentes que combinam de verdade
            </span>
            <h1 className="mt-6 max-w-3xl font-display text-4xl leading-tight text-tinta sm:text-6xl">
              Acerte no presente sem perder horas pesquisando.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-tinta-suave sm:text-lg">
              O Tindô conversa com você sobre a pessoa, a ocasião e o orçamento — e devolve ideias
              que fazem sentido, com o porquê de cada uma.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#conversa"
                className="rounded-redondo bg-primaria px-6 py-3 text-sm font-semibold text-primaria-contraste shadow-suave transition hover:bg-primaria-escura"
              >
                Começar agora
              </a>
              <a
                href="#como-funciona"
                className="rounded-redondo border border-borda-forte bg-superficie px-6 py-3 text-sm font-semibold text-tinta transition hover:border-primaria hover:text-primaria-escura"
              >
                Ver como funciona
              </a>
            </div>
            <p className="mt-6 text-xs text-tinta-tenue">
              Sem cadastro · Sem custo · Você decide onde comprar
            </p>
          </div>
        </section>

        <section id="como-funciona" className="border-t border-borda bg-superficie-suave">
          <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6">
            <h2 className="font-display text-3xl text-tinta sm:text-4xl">Como funciona</h2>
            <p className="mt-3 max-w-2xl text-tinta-suave">
              Três passos simples entre a dúvida e uma escolha em que você confia.
            </p>
            <div className="mt-10 grid gap-5 sm:grid-cols-3">
              {PASSOS.map((passo, indice) => (
                <div
                  key={passo.titulo}
                  className="flex flex-col gap-3 rounded-confortavel border border-borda bg-superficie p-6 shadow-suave"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-redondo bg-acento-suave font-display text-lg text-acento">
                    {indice + 1}
                  </span>
                  <h3 className="font-display text-xl text-tinta">{passo.titulo}</h3>
                  <p className="text-sm leading-relaxed text-tinta-suave">{passo.texto}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="conversa" className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="mb-8 text-center">
            <h2 className="font-display text-3xl text-tinta sm:text-4xl">
              Vamos achar o presente certo
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-tinta-suave">
              Responda algumas perguntas rápidas. Em instantes você recebe ideias com o motivo de
              cada uma combinar.
            </p>
          </div>
          <Conversa />
        </section>

        <section id="porque" className="border-t border-borda bg-superficie-suave">
          <div className="mx-auto w-full max-w-5xl px-4 py-16 sm:px-6">
            <h2 className="font-display text-3xl text-tinta sm:text-4xl">Por que o Tindô</h2>
            <div className="mt-10 grid gap-5 sm:grid-cols-2">
              {DIFERENCIAIS.map((item) => (
                <div
                  key={item.titulo}
                  className="rounded-confortavel border border-borda bg-superficie p-6 shadow-suave"
                >
                  <h3 className="font-display text-xl text-tinta">{item.titulo}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-tinta-suave">{item.texto}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-borda">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-center gap-2 px-4 py-10 text-center sm:px-6">
          <span className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-redondo bg-primaria text-primaria-contraste">
              <MarcaTindo className="h-4 w-4" />
            </span>
            <span className="font-display text-lg text-tinta">Tindô</span>
          </span>
          <p className="max-w-xl text-xs text-tinta-tenue">
            Curadoria de presentes. Nenhuma compra acontece aqui — a gente sugere, você escolhe onde
            comprar.
          </p>
        </div>
      </footer>
    </div>
  );
}
