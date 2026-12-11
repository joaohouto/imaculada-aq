# 0009 · Componentes base com shadcn/ui e ícones com Phosphor Icons

- **Status:** Aceita
- **Data:** 2026-12-10
- **Decidido por:** Equipe do projeto

## Contexto

O projeto precisa de componentes acessíveis (botões, diálogos, menus, selects, formulários do painel) mantidos por voluntários, sem depender de uma biblioteca fechada que imponha visual próprio e sem reescrever primitivas de acessibilidade do zero.

## Opções consideradas

1. **Escrever todas as primitivas manualmente com Tailwind CSS:** controle total, mas alto risco de regressões de acessibilidade em teclado, foco e ARIA (especialmente em modais, selects e menus do painel).
2. **Biblioteca de componentes pronta (MUI, Ant Design, Chakra):** acelera o painel, mas impõe visual próprio difícil de alinhar aos tokens da paróquia e aumenta o bundle.
3. **shadcn/ui (via CLI) + Phosphor Icons (`@phosphor-icons/react`):** copia o código dos componentes acessíveis (sobre `@base-ui/react`) diretamente para `src/components/ui/`, estilizados com Tailwind CSS e mapeados para os tokens de `src/ui/tokens.css`. Phosphor Icons oferece traço consistente com pesos configuráveis (`regular`, `bold`, `fill`).

## Decisão

Adotar **shadcn/ui** inicializado pela CLI (`components.json`) com **Phosphor Icons** (`@phosphor-icons/react`) como biblioteca de ícones padrão (`iconLibrary: "phosphor"`). As variáveis semânticas do shadcn em `src/app/globals.css` apontam diretamente para os tokens da paróquia em `src/ui/tokens.css`.

## Consequências

- **Mais fácil:** construir formulários e telas do painel com acessibilidade sólida de teclado e ARIA desde o primeiro dia, mantendo controle total do código e dos tokens visuais.
- **Atenção necessária:** ao adicionar novos componentes com `pnpm dlx shadcn@latest add`, revisar se o código gerado respeita os tokens da paróquia, alvos de toque de 44×44 px e foco visível de 3 px, além de fixar versões exatas de novas dependências no `package.json`.
