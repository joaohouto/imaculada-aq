# Site da Paróquia Nossa Senhora da Imaculada Conceição

Site oficial e painel administrativo da **Paróquia Nossa Senhora da Imaculada Conceição** (Aquidauana-MS · Diocese de Jardim), mantido por voluntários da Pastoral da Comunicação (Pascom).

## Documentação

Antes de contribuir, leia o guia de entrada em [AGENTS.md](./AGENTS.md) e a documentação em `docs/`:

- [00 · Visão geral](./docs/00-visao-geral.md)
- [01 · Identidade visual](./docs/01-identidade-visual.md)
- [02 · Seções e casos de uso](./docs/02-secoes-e-casos-de-uso.md)
- [03 · Modelo de dados](./docs/03-modelo-de-dados.md)
- [04 · Arquitetura](./docs/04-arquitetura.md)
- [05 · Estratégia de testes](./docs/05-estrategia-de-testes.md)
- [06 · Plano de implementação](./docs/06-plano-de-implementacao.md)
- [07 · Deploy e operação](./docs/07-deploy-e-operacao.md)
- [08 · Conteúdo e pendências](./docs/08-conteudo-e-pendencias.md)
- [Registros de decisão (ADR)](./docs/adr/README.md)

## Pré-requisitos

- **Node.js** na versão indicada em `.nvmrc` (Node 26 LTS)
- **pnpm** `>= 12`

## Como rodar do zero

1. Instale as dependências:

   ```bash
   pnpm install
   ```

2. Copie o modelo de variáveis de ambiente e preencha os valores do seu ambiente local:

   ```bash
   cp .env.example .env.local
   ```

   > Nunca versione `.env.local` nem segredos reais no repositório.

3. Suba o servidor de desenvolvimento:

   ```bash
   pnpm dev
   ```

   Acesse `http://localhost:3000`. Em desenvolvimento, a página de verificação visual dos tokens fica em `http://localhost:3000/dev/estilos` (bloqueada em produção).

## Comandos principais

| Objetivo                             | Comando                             |
| ------------------------------------ | ----------------------------------- |
| Desenvolvimento                      | `pnpm dev`                          |
| Lint                                 | `pnpm lint`                         |
| Formatação                           | `pnpm format` · `pnpm format:check` |
| Checagem de tipos                    | `pnpm typecheck`                    |
| Testes unitários e de integração     | `pnpm test`                         |
| Testes end-to-end (Playwright + axe) | `pnpm test:e2e`                     |
| Build de produção                    | `pnpm build`                        |
| Verificação completa (CI)            | `pnpm verify`                       |

Para rodar os testes E2E pela primeira vez na sua máquina, instale o navegador Chromium do Playwright:

```bash
pnpm exec playwright install chromium
```

## Adicionando componentes de interface

Usamos **shadcn/ui** (com `@base-ui/react`) e **Phosphor Icons** (`@phosphor-icons/react`), estilizados com os tokens da paróquia em `src/ui/tokens.css`.

```bash
pnpm dlx shadcn@latest add <componente>
```

Ao instalar um componente novo, ajuste os estilos para usar apenas os tokens de `src/ui/tokens.css` (sem cores hexadecimais soltas) e confira o foco visível e o contraste.
