# Guia da Liturgia · Calendário Litúrgico no Site

Este guia explica, em linguagem simples e sem precisar saber programar, como a equipe de **Liturgia** (em conjunto com o **pároco**) confere e atualiza as celebrações litúrgicas exibidas no site.

## 1. Regra de ouro

Nenhuma celebração aparece no site sem ter sido conferida. No arquivo do calendário (`src/content/liturgy/celebrations.br.json`), cada celebração tem um estado:

- **`draft` (rascunho):** fica **invisível** no site público.
- **`reviewed` (conferido):** aparece na Agenda (camada Litúrgico) e no cartão "Hoje" da página inicial.

## 2. Como conferir e liberar uma celebração

1. Abra a lista de celebrações pendentes (ou peça à Pascom o relatório rodando `node scripts/draft-sanctoral.ts`).
2. Confira no **Diretório da Liturgia da CNBB** do ano vigente:
   - Nome oficial da celebração em português do Brasil.
   - Data (fixa ou móvel em relação à Páscoa / Advento).
   - Grau (`solemnity`, `feast`, `memorial` ou `optional_memorial`).
   - Cor litúrgica (`green`, `violet`, `white`, `red`, `rose` ou `gold`).
3. Quando estiver confirmado pelo pároco, altere na entrada:
   - `"reviewStatus": "reviewed"`
   - `"reviewedBy": "Nome de quem conferiu"`
   - `"reviewedAt": "AAAA-MM-DD"` (data da conferência)
4. A Pascom roda os testes automáticos (`pnpm verify`) e publica.

## 3. O que fazer se a CNBB mudar uma norma

Exemplo: se a CNBB alterar a transferência de uma solenidade (como Ascensão ou Epifania) ou incluir uma nova memória obrigatória no calendário brasileiro:

1. Ajuste a regra (`rule`) ou o grau (`rank`) da entrada correspondente em `celebrations.br.json`.
2. Atualize a versão da base (`LITURGICAL_CALENDAR_VERSION` em `src/domain/liturgy/types.ts`) para que fique claro em **Painel → Configurações** qual versão do calendário está no ar.
3. Para acrescentar uma **celebração própria** (ex.: padroeiro de uma capela ou festa da congregação Redentorista), adicione a entrada com `"scope": "local"` e, se houver festa vinculada na Agenda, registre o vínculo em `src/content/liturgy/local.json`.
