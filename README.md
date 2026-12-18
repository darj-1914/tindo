# Tindô — acerte no presente

Assistente que ajuda a escolher presentes. Você conversa sobre a pessoa, a ocasião e o
orçamento, e o Tindô devolve ideias que combinam, com o motivo de cada sugestão.

## Stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack)
- React 19 + TypeScript
- Tailwind CSS 4

O MVP é um monólito full-stack sem banco de dados: o perfil do presenteado e a conversa ficam
no cliente e são enviados a cada requisição para `POST /api/chat`.

## Como rodar

Requer Node 20.9+ (recomendado 22).

```bash
npm install
npm run dev
```

Abra http://localhost:3000.

## Provedores de IA

A camada de IA fica em `src/lib/ia/` e é acessada por uma interface única (`ProvedorIA`):

- **heurístico** (`mock.ts`): curadoria local com o catálogo do Tindô. Funciona sem chave e
  sem custo — é o padrão.
- **gemini** (`gemini.ts`): modelo em nuvem via Google Gemini (plano gratuito).

A escolha é feita por `criarProvedorIA()` em `src/lib/ia/index.ts`, a partir das variáveis de
ambiente. Veja o `.env.example`.

```bash
cp .env.example .env.local
```

## Scripts

```bash
npm run dev     # desenvolvimento
npm run build   # build de produção
npm run start   # servir o build
npm run lint    # ESLint
```

## Estrutura

```
src/
  app/                 # rotas, layout e estilos globais
    api/chat/route.ts  # orquestração do turno
  componentes/         # UI (landing + conversa)
  lib/
    dominio/           # tipos, perfil, perguntas, recomendação, catálogo
    ia/                # interface, provedor heurístico e Gemini
    servicos/          # serviço de turno da conversa
```
