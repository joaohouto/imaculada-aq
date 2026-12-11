# 0001 · Next.js + TypeScript próprio, sem CMS pronto

- **Status:** Aceita
- **Data:** 2026-12

## Contexto
O site precisa de painel com papéis por pastoral, exceções de horário que sobrepõem horários regulares, janela de transmissão e álbuns ligados a edições anuais de eventos. A equipe é de voluntários da Pascom e quer um único repositório testado e documentado.

## Opções consideradas
1. **Strapi (CMS headless):** painel pronto; porém exige segundo serviço para hospedar e manter, e as regras específicas (resolução de horários, permissões por pastoral, auditoria) viram plugins e customizações.
2. **Next.js + TypeScript próprio:** mais código para escrever, mas uma só aplicação, um só deploy, tipos compartilhados e regras testáveis.

## Decisão
Next.js (App Router) + TypeScript `strict`, com painel interno no mesmo projeto.

## Consequências
Formulários, listagens e permissões do painel são construídos à mão (aceito). Toda regra de negócio vive em `src/domain` e é testada. Manutenção exige documentação e testes rigorosos (ver `docs/05`).
