# 10 · Calendário litúrgico e reorganização da Agenda (Rodada C)

> Pré-requisito: Rodada B concluída (`docs/09`). Este documento substitui o item "Calendário litúrgico" da Fase 2 de `docs/06` e inclui a reorganização da Agenda que o acompanha.

## Decisões já tomadas

| Assunto | Decisão |
|---|---|
| Corpus Christi | Celebrado **na quinta-feira** (regra de data fixa em relação à Páscoa; **sem** configuração local) |
| Quem confere os dados | **Liturgia, em conjunto com o padre** |
| Celebração própria | A **Festa da Padroeira** (Solenidade da Imaculada Conceição, 8 de dezembro, com a Novena). Nenhuma outra por ora; a estrutura deve permitir acrescentar depois |
| Textos litúrgicos | **Não copiar.** Leituras e orações ficam como link para fonte oficial (a definir pela liturgia) |

## Escopo

**Dentro:**
- Cálculo das datas móveis e dos tempos litúrgicos para qualquer ano.
- Calendário romano para o Brasil: domingos, solenidades, festas e memórias, com **cor litúrgica** e **grau**.
- Camada "Litúrgico" na Agenda e no cartão "Hoje" da home.
- Ligação da Solenidade da Imaculada Conceição à Novena e Festa da Padroeira da paróquia.
- Reorganização da página de Agenda (lista primeiro, calendário secundário).

**Fora (por ora):** santos e devoções locais da congregação, feed `.ics`, leituras do dia, tema de cor do site inteiro, liturgia das horas.

## Princípio de segurança do conteúdo

Erro litúrgico é constrangedor e difícil de desfazer. Por isso:

1. **Fórmulas** (Páscoa, datas móveis, tempos) são código puro, testado contra datas conhecidas.
2. **Dados** (nomes, graus, cores, regras de cada celebração) ficam em arquivo versionado, cada entrada com `reviewStatus`.
3. **Só entradas conferidas aparecem no site.** Entrada `draft` fica invisível. O go-live exige **100% das solenidades e festas conferidas**; memórias podem ser conferidas depois.
4. A biblioteca **romcal** é usada **apenas em desenvolvimento**: gerar um rascunho do arquivo de dados e servir de **oráculo de teste**. Nunca como dependência de produção (o pacote do Brasil está em versão alfa; a biblioteca avisa que pode haver quebras entre versões menores).

## Arquitetura

```
src/
  domain/liturgy/
    easter.ts            # computeEaster(year)
    seasons.ts           # tempos e ano litúrgico
    rules.ts             # tipos de regra de data
    precedence.ts        # precedência e transferências
    resolve.ts           # getLiturgicalDay / getLiturgicalMonth
    types.ts
  content/liturgy/
    celebrations.br.json # base conferida
    local.json           # ajustes locais (padroeira)
scripts/
  draft-sanctoral.ts     # gera rascunho com romcal (somente dev)
tests/unit/liturgy/
```

Tudo em `src/domain/liturgy` é **função pura**, sem I/O, com `now`/ano como parâmetro. O resultado de um ano inteiro é calculado uma vez e **memorizado**.

### Tipos

```ts
type LiturgicalColor = 'green' | 'violet' | 'white' | 'red' | 'rose' | 'gold';
type Rank =
  | 'solemnity' | 'feast' | 'memorial' | 'optional_memorial'
  | 'sunday' | 'weekday' | 'triduum' | 'holy_week' | 'octave';

type DateRule =
  | { type: 'fixed'; month: number; day: number }
  | { type: 'easter_offset'; days: number }                // 0 = Domingo de Páscoa
  | { type: 'nth_weekday'; month: number; weekday: number; nth: 1|2|3|4|-1 }
  | { type: 'advent_offset'; days: number };               // relativo ao 1º domingo do Advento

interface Celebration {
  id: string;                    // estável, em inglês (ex.: 'immaculate-conception')
  name: string;                  // em português do Brasil
  rule: DateRule;
  rank: Rank;
  precedence: number;            // 1–13, Tabela dos Dias Litúrgicos
  color: LiturgicalColor;
  scope: 'general' | 'brazil' | 'local';
  notes?: string;
  source: string;                // documento de referência conferido
  reviewStatus: 'draft' | 'reviewed';
  reviewedBy?: string;
  reviewedAt?: string;           // YYYY-MM-DD
}
```

Um teste valida o arquivo com Zod: `id` único, regras válidas, `precedence` entre 1 e 13, `reviewedAt` obrigatório se `reviewed`.

## Regras de cálculo

Todas as datas são **datas civis** (`YYYY-MM-DD`), sem fuso (ver ADR-0008).

### Páscoa

Algoritmo de computus gregoriano (por exemplo, de Meeus/Jones/Butcher). Valores de verificação obrigatórios:

| Ano | Páscoa |
|---|---|
| 2022 | 17/04 |
| 2023 | 09/04 |
| 2024 | 31/03 |
| 2025 | 20/04 |
| 2026 | 05/04 |
| 2027 | 28/03 |
| 2028 | 16/04 |
| 2029 | 01/04 |
| 2030 | 21/04 |

### Datas móveis a partir da Páscoa (deslocamento em dias)

| Celebração | Regra |
|---|---|
| Quarta-feira de Cinzas | −46 |
| Domingo de Ramos | −7 |
| Quinta-feira Santa | −3 |
| Sexta-feira da Paixão | −2 |
| Sábado Santo (Vigília Pascal na noite) | −1 |
| Domingo de Páscoa | 0 |
| Pentecostes | +49 |
| Santíssima Trindade (domingo) | +56 |
| **Corpus Christi (quinta-feira)** | **+60** |
| Sagrado Coração de Jesus (sexta-feira) | +68 |
| Imaculado Coração de Maria (sábado) | +69 |
| Ascensão | **a confirmar pela liturgia**: quinta-feira (+39) ou domingo (+42), conforme a norma do calendário brasileiro |
| Epifania | **a confirmar**: 6/1 ou domingo, conforme a norma do calendário brasileiro |

Valores de verificação: Corpus Christi 2026 = **04/06/2026**; 2027 = **27/05/2027**. Quarta de Cinzas 2026 = **18/02/2026**; 2027 = **10/02/2027**. Pentecostes 2027 = **16/05/2027**.

### Advento e ano litúrgico

- **1º domingo do Advento:** o domingo entre 27/11 e 03/12. Verificação: 2024 = 01/12, 2025 = 30/11, 2026 = **29/11**, 2027 = 28/11.
- **Cristo Rei:** domingo imediatamente anterior ao 1º domingo do Advento.
- **Ciclo dos domingos (A, B, C):** seja `N` o ano civil em que o ano litúrgico **termina** (ano do Advento + 1). `N mod 3 = 1` → A; `= 2` → B; `= 0` → C. Verificação: Advento 2025 → **A**; Advento 2026 → **B**.
- **Ciclo dos dias de semana (I, II):** `N` ímpar → I; `N` par → II. Verificação: Advento 2025 → **II**; Advento 2026 → **I**.

### Tempos litúrgicos

Advento · Natal · Tempo Comum (duas partes) · Quaresma · Tríduo Pascal · Páscoa. A função `getLiturgicalSeason(date)` retorna o tempo, a semana dentro do tempo e a cor base. Os limites exatos (por exemplo, fim do Natal no Batismo do Senhor) seguem as Normas Universais do Ano Litúrgico e do Calendário e são **verificados com o oráculo** nos testes.

## Precedência e transferências

Cada celebração tem `precedence` conforme a **Tabela dos Dias Litúrgicos** (13 níveis) das Normas Universais do Ano Litúrgico e do Calendário. **O agente deve consultar o texto oficial e o oráculo, não inferir.**

Em cada dia: ganha a celebração de **menor número de precedência**. Se uma **solenidade** é impedida, é **transferida** para o dia mais próximo que não esteja ocupado por dias dos níveis 1 a 8 da tabela. As exceções conhecidas entram como regra explícita:

| Caso | Efeito |
|---|---|
| Solenidade da Imaculada Conceição (8/12) em **domingo do Advento** | Transferida para **9/12** (segunda). Ocorre em 2024 e **2030** |
| Anunciação (25/03) na Semana Santa ou na oitava da Páscoa | Transferida para a **segunda-feira depois do 2º domingo da Páscoa**. Em 2027, 25/03 é Quinta-feira Santa, então vai para **05/04/2027** |
| Memórias obrigatórias durante a Quaresma | Tratadas como **memórias facultativas** |

Todos os casos acima entram em teste. Itens marcados "a confirmar" ficam como `draft` até a liturgia fechar.

## Ligação com a Festa da Padroeira

`content/liturgy/local.json`:

```json
{
  "immaculate-conception": {
    "patronal": true,
    "displayName": "Solenidade da Imaculada Conceição, padroeira da paróquia",
    "linkedEventSeries": "novena-e-festa-da-padroeira"
  }
}
```

- O dia 8/12 aparece **uma só vez** na Agenda, como celebração litúrgica **e** evento paroquial vinculado (a Novena começa 9 dias antes, 29/11).
- Decisões que precisam de resposta da liturgia e do padre:
  1. A Novena **sempre** começa em 29/11, ou acompanha outra regra (por exemplo, o 1º domingo do Advento)? Em 2026 coincidiram, mas as duas regras divergem em outros anos.
  2. Quando 8/12 cair em domingo do Advento (2030), a **festa e a novena** seguem a transferência litúrgica para 9/12?

## API do módulo

```ts
getLiturgicalDay(date: string): LiturgicalDay
getLiturgicalMonth(year: number, month: number): LiturgicalDay[]
getLiturgicalYearInfo(adventYear: number): { sundayCycle: 'A'|'B'|'C'; weekdayCycle: 'I'|'II'; ... }

interface LiturgicalDay {
  date: string;
  season: 'advent'|'christmas'|'ordinary'|'lent'|'triduum'|'easter';
  seasonWeek?: number;
  color: LiturgicalColor;
  celebrations: Array<{ id: string; name: string; rank: Rank; color: LiturgicalColor; patronal?: boolean }>;
  optionalMemorials: Array<{ id: string; name: string }>;
}
```

Entradas `draft` **não** aparecem. A interface mostra a **versão da base** (`calendarVersion`) em Configurações, para a liturgia saber o que está publicado.

## Cores litúrgicas na interface

- A cor é um **marcador** (ponto ou faixa) acompanhado do **nome da cor em texto** ("Roxo", "Verde"), nunca sozinho.
- Tokens decorativos próprios (`--lit-green`, `--lit-violet`, `--lit-white`, `--lit-red`, `--lit-rose`, `--lit-gold`) com contraste mínimo de 3:1 contra o fundo do componente. Branco precisa de **contorno** para ser visível.
- O tema do site **não** muda de cor com o tempo litúrgico.

## Reorganização da Agenda

Problemas atuais: quatro blocos empilhados, chip repetido a cada dia de evento longo, calendário mensal ilegível no celular, edições antigas misturadas com as futuras.

### Estrutura

1. **Lista "Próximos"** no topo, com eventos confirmados e anuais "data a confirmar".
2. **Visão em calendário mensal** como alternativa (abas "Lista" e "Calendário"). No **celular**, só lista.
3. **Evento de vários dias** vira **uma barra contínua** no calendário, não um chip por dia.
4. **Camadas** com filtro: Paroquial · Pastoral · Diocesano · **Litúrgico**. Padrão: Paroquial, Pastoral e Diocesano ligados; Litúrgico mostra **domingos, solenidades e festas** (memórias atrás de um interruptor "Mostrar memórias").
5. **Legenda** com as cores litúrgicas e o significado de "data a confirmar".
6. **Arquivo por ano**: "Edições realizadas" sai da página principal e vai para `/agenda?ano=2025` e para a página de cada série.
7. **Detalhe do dia**: ao tocar em um dia, lista celebração litúrgica (com cor e grau), eventos e horários especiais.

### Home

O cartão "Hoje" ganha uma linha com a celebração do dia e a cor ("Terça-feira da 1ª semana do Advento, roxo" ou "Solenidade da Imaculada Conceição, branco"), sem trocar o tema.

## Tarefas (E12)

| ID | Tarefa | Aceite | Dep. |
|---|---|---|---|
| E12-1 | `computeEaster` e datas móveis, com a tabela de verificação | Todos os valores desta página passam; 100% de ramos | R1 |
| E12-2 | Tempos litúrgicos, 1º domingo do Advento, ano litúrgico e ciclos | Valores de verificação passam; limites dos tempos batem com o oráculo de 2024 a 2035 | E12-1 |
| E12-3 | Esquema Zod, `celebrations.br.json` e carregador. **Parte A (agente):** próprio do tempo, regras e esqueleto. **Parte B (liturgia):** santoral | Arquivo inválido falha no CI; entrada `draft` não aparece no site | E12-2 |
| E12-4 | `scripts/draft-sanctoral.ts` com romcal (dev) gerando rascunho em `draft`; guia de conferência | Script reproduzível; nenhuma dependência de romcal em produção | E12-3 |
| E12-5 | Precedência e transferências, incluindo 8/12 de 2024 e 2030 e Anunciação de 2027 | Casos da tabela acima passam | E12-3 |
| E12-6 | `resolve.ts` (`getLiturgicalDay`, `getLiturgicalMonth`) com memorização e ajuste local da Padroeira | Um mês é calculado em tempo desprezível; Padroeira aparece uma vez, ligada à série | E12-5 |
| E12-7 | Teste de oráculo: compara datas e graus com romcal de 2024 a 2035 | Divergências listadas; cada uma resolvida ou justificada em nota | E12-6 |
| E12-8 | UI: reorganização da Agenda (abas, barras contínuas, camadas, legenda, arquivo por ano, detalhe do dia) | UC04 e UC05 atualizados em e2e; celular só com lista; axe sem violações | E12-6 |
| E12-9 | Cartão "Hoje" na home com celebração e cor | Texto e cor corretos em dias de Advento, Natal, Quaresma e Tempo Comum | E12-6 |
| E12-10 | Guia para a liturgia: como conferir e marcar `reviewed`, o que fazer se a CNBB mudar uma norma | Guia de uma página testado por quem não programa | E12-4 |

### Revisão do épico E12

- [ ] Tabelas de verificação (Páscoa, Cinzas, Pentecostes, Corpus Christi, Advento, ciclos) passam.
- [ ] Teste de oráculo executado e divergências resolvidas.
- [ ] 100% das solenidades e festas conferidas pela liturgia e pelo padre.
- [ ] Nenhuma entrada `draft` visível no site.
- [ ] Cor litúrgica sempre com texto; contraste conferido.
- [ ] Nenhum texto litúrgico copiado; links para fonte oficial definidos.
- [ ] Padroeira aparece uma vez e leva à série da Novena.
- [ ] Agenda legível a 360 px e por teclado.

## Pendências para a liturgia e o padre

| Item | Responsável |
|---|---|
| Ascensão: quinta-feira ou domingo | Liturgia / padre |
| Epifania: 6/1 ou domingo | Liturgia / padre |
| Nossa Senhora Aparecida (12/10): grau no calendário brasileiro | Liturgia |
| Regra de início da Novena e tratamento de 2030 | Liturgia / padre |
| Fonte oficial para linkar leituras e textos | Liturgia |
| Mostrar memórias facultativas por padrão? (sugestão: não) | Padre |
| Lista de conferência do santoral (a partir do rascunho) | Liturgia |
| Celebrações próprias adicionais, se algum dia houver (a estrutura permite) | Padre |
