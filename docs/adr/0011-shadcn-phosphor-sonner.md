# ADR-0011 · Stack de interface: shadcn/ui, Phosphor Icons e Sonner

- **Status:** Aceito
- **Data:** 2026-12-12

## Contexto

Para manter consistência visual, acessibilidade (foco visível, ARIA, teclado) e velocidade de manutenção por voluntários sem adicionar um framework pesado de componentes, foi necessário padronizar primitivos de UI, ícones e feedback de ações no painel.

## Decisão

1. **shadcn/ui** (com `@base-ui/react`) para componentes base (`Button`, `Card`, `Dialog`, `Input`, `Select`, `Popover`, `Calendar`, `Avatar`, `Badge`, `Textarea`), estilizados com os tokens da paróquia (`src/ui/tokens.css`).
2. **Phosphor Icons** (`@phosphor-icons/react`) como família única de ícones (em vez de Lucide), utilizando peso `regular` onde o ícone carrega significado semântico (garantindo contraste ≥ 3:1) e `light` em elementos puramente decorativos.
3. **Sonner** (`sonner`) para toasts de feedback no painel (em vez de query params `?ok=` / `?erro=` na URL), configurado com `duration={6000}`, botão de fechar e `aria-live`.
4. Formulários de criação e edição de listas no painel ficam dentro de `Dialog` acessíveis, mantendo as listagens limpas e legíveis.

## Consequências

- Eliminação de URLs poluídas com mensagens de status.
- Componentes acessíveis com retorno automático de foco ao fechar diálogos.
