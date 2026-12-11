# 0008 · Horários resolvidos por função pura, fuso fixo, datas civis em texto

- **Status:** Aceita
- **Data:** 2026-12

## Contexto
Horário errado é o erro mais caro do site. Há horários regulares por dia da semana e exceções por período (Novena, Semana Santa, feriados) que substituem, acrescentam ou cancelam. Servidores rodam em UTC.

## Decisão
- `resolveSchedule(date, entries, exceptions)` é função pura em `src/domain`, com regras de precedência documentadas em `docs/03` e testes exaustivos.
- A prévia do painel e o site público usam **a mesma função**.
- Fuso fixo `America/Campo_Grande`; nunca o fuso do servidor.
- Datas civis são `YYYY-MM-DD` (texto) e horários recorrentes `HH:mm` (texto). Só instantes reais são `Date` em UTC.
- "Realizado", "em breve" e "expirado" são **derivados**, nunca gravados.
- **Biblioteca de datas (validada em E3-1):** aritmética pura de datas civis (`Date.UTC`) combinada com `Intl.DateTimeFormat(..., { timeZone: "America/Campo_Grande" })` nativo do Node 26 LTS em `src/domain/time/civil-date.ts` — sem dependência externa pesada e validada na suíte com `TZ=UTC` e `TZ=America/Sao_Paulo`.

## Consequências
Sem rotinas agendadas para "virar" estados. Toda mudança nas regras de precedência exige atualizar `docs/03`, os testes e este ADR.
