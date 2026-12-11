# 03 · Modelo de dados, regras e permissões

Banco: MongoDB Atlas. ODM: Mongoose. Validação: Zod (fonte da verdade nas bordas). Nomes em inglês (ver glossário em `00`). Todas as coleções têm `createdAt` e `updatedAt` (timestamps do Mongoose).

## Convenções de dados

- **Datas civis** (dia sem hora): string `YYYY-MM-DD`. Usadas em exceções, edições de eventos, overrides, banners e links.
- **Horários recorrentes:** string `HH:mm` no fuso `America/Campo_Grande`.
- **Instantes reais** (ex.: `publishedAt`): `Date` em UTC.
- **Dia da semana:** inteiro `0–6`, onde `0 = domingo`.
- **IDs expostos** à aplicação são `string`. ObjectId não atravessa a fronteira servidor-cliente.
- **Exclusão lógica:** campo `status` ou `active`. Exclusão definitiva só para `admin` e gera `AuditLog`.
- **Slug:** gerado do título (sem acentos, minúsculas, hífens), **imutável após publicado**, único na coleção.
- **Enums** definidos uma única vez em `src/domain/enums.ts` e reaproveitados por Zod e Mongoose.

## Entidades

### Acesso

**`User`**

| Campo | Tipo | Notas |
|---|---|---|
| `email` | string | único, minúsculas |
| `name` | string | |
| `role` | enum `admin · secretary · liturgy · pascom · coordinator` | |
| `pastoralIds` | ObjectId[] | usado por `coordinator` (e opcional para outros) |
| `status` | enum `invited · active · disabled` | |
| `googleSub` | string? | identificador permanente do Google; gravado no primeiro login; índice único esparso |
| `lastLoginAt` | Date? | |

> Não existe coleção `Invitation`. Convidar = criar `User` com `status: invited`. Detalhes do login no ADR-0004.

**`AuditLog`**

| Campo | Tipo | Notas |
|---|---|---|
| `actorId` | ObjectId | |
| `action` | enum `create · update · publish · unpublish · archive · restore · delete · login_denied` | |
| `entityType` | string | |
| `entityId` | string | |
| `summary` | string | texto curto do que mudou (campos alterados, sem conteúdo sensível) |

Sem IP e sem corpo de conteúdo. Visível só para `admin`.

### Estrutura da paróquia

**`Community`**: `name`, `slug`, `address`, `geo {lat,lng}?`, `phone?`, `photoPublicId?`, `notes?`, `active`. **Entidade plana**, sem setores. A Matriz é uma comunidade.

**`Pastoral`**: `name`, `slug`, `kind` (`pastoral · movement · service`), `description`, `photoPublicId?`, `publicContact?` (nome, telefone ou e-mail), `contactConsent` (boolean; sem `true` o contato não é exibido), `active`.

**`Clergy`**: `name`, `congregation?` (ex.: CSSR), `photoPublicId?`, `bio?`.
**`ClergyAssignment`**: `clergyId`, `role` (`parish_priest · parochial_vicar · deacon`), `startDate`, `endDate?` (aberta = em exercício), `communityId?`. A página "Párocos" é **derivada**: pároco atual = atribuição `parish_priest` sem `endDate`.

### Horários e transmissão

**`TimeSlot`** (subdocumento, com `_id` estável)

| Campo | Tipo | Notas |
|---|---|---|
| `_id` | ObjectId | identifica a faixa (usado pelo override) |
| `start` | `HH:mm` | |
| `end` | `HH:mm?` | faixas como confissão têm fim |
| `label` | string? | ex.: "Terço Mariano" |
| `broadcastPlanned` | boolean | a transmissão é **prevista** nesta faixa |

> `broadcastPlanned` fica na **faixa**, não na entrada: no domingo a missa das 19h30 é transmitida e a das 8h30 não (a confirmar).

**`ScheduleEntry`** (horário regular)

| Campo | Tipo | Notas |
|---|---|---|
| `type` | enum `mass · confession · office · visit · adoration` | |
| `weekday` | 0–6 | uma entrada por dia da semana |
| `communityId` | ObjectId | |
| `slots` | `TimeSlot[]` | ≥ 1 |
| `tags` | enum[] | lista controlada, ex.: `adoration_after_communion` |
| `locationNote` | string? | ex.: "Secretaria paroquial" |
| `note` | string? | |
| `active` | boolean | |

**`ScheduleException`**

| Campo | Tipo | Notas |
|---|---|---|
| `title` | string | ex.: "Novena e Festa da Padroeira" |
| `startDate`, `endDate` | `YYYY-MM-DD` | inclusivos; `endDate ≥ startDate` |
| `mode` | enum `replace · add · cancel` | |
| `scope` | `{ types: EntryType[]; communityId?: ObjectId }` | `types` vazio = todos os tipos |
| `items` | `ExceptionItem[]` | obrigatório em `replace` e `add`; vazio em `cancel` |
| `note` | string? | |
| `active` | boolean | |

`ExceptionItem`: `type`, `communityId?`, `weekdays: number[]` (vazio = todos os dias do período), `slots: TimeSlot[]`, `tags`, `note?`.

**`LivestreamOverride`**: `slotId` (ObjectId da faixa), `date` (`YYYY-MM-DD`), `status` (`cancelled`), `note?`, `createdBy`. Índice único `(slotId, date)`. O botão "desfazer" apaga o registro.

### Conteúdo

**`EventSeries`**: `name`, `slug`, `category` (`parish · pastoral · diocesan`), `description`, `pastoralId?`, `typicalMonth?` (texto livre, ex.: "novembro"), `recurring` (boolean), `active`.

**`EventOccurrence`**: `seriesId`, `year`, `startDate`, `endDate?`, `startTime?`, `endTime?`, `location?`, `status` (`to_confirm · confirmed · cancelled`), `program?` (lista simples de dias e itens). Índice único `(seriesId, year)`. Estado "realizado" é **derivado** (fim já passou), nunca gravado.

**`Post`**: `title`, `slug`, `summary`, `bodyHtml` (já sanitizado), `coverPublicId?`, `category` (`news · notice · abinc · liturgy · other`), `pastoralId?`, `authorId`, `status` (`draft · published · archived`), `publishedAt?`, `pinned`.

**`Album`**: `title`, `date` (`YYYY-MM-DD`), `eventOccurrenceId?`, `pastoralId?`, `communityId?`, `driveUrl`, `provider` (derivado do domínio), `coverPublicId?`, `photographers: string[]`, `tags: string[]`, `containsMinors` (boolean), `status` (`draft · published · archived`). Sem slug, sem página própria.

**`Banner`**: `text`, `href?`, `tone` (`info · alert`), `startDate`, `endDate`, `active`.

**`LinkItem`**: `label`, `url`, `icon?`, `order`, `startDate?`, `endDate?`, `active`.

**`SiteSettings`** (documento único)

`officialName`, `aliases[]`, `address`, `geo`, `phone`, `whatsappUrl`, `email`, `socials` (Instagram, YouTube), `youtubeChannelId`, `livestream { minutesBefore: 15, minutesAfter: 90 }`, `imagePolicyVersion`, `defaultOgImagePublicId?`.

## Índices

| Coleção | Índices |
|---|---|
| `User` | `email` único · `googleSub` único esparso |
| `ScheduleEntry` | `{ active, weekday }` |
| `ScheduleException` | `{ active, startDate, endDate }` |
| `LivestreamOverride` | `{ slotId, date }` único |
| `EventSeries` | `slug` único |
| `EventOccurrence` | `{ seriesId, year }` único · `{ startDate }` |
| `Post` | `slug` único · `{ status, publishedAt: -1 }` · `{ pastoralId }` |
| `Album` | `{ status, date: -1 }` · `{ eventOccurrenceId }` · texto em `title` e `tags` |
| `Community`, `Pastoral` | `slug` único |
| `AuditLog` | `{ createdAt: -1 }` · `{ entityType, entityId }` |

## Algoritmo: `resolveSchedule`

Função pura em `src/domain/schedule/resolve-schedule.ts`.

```ts
resolveSchedule(date: string, entries: ScheduleEntry[], exceptions: ScheduleException[]): ResolvedItem[]
```

1. `dow` = dia da semana de `date` (no fuso fixo).
2. `base` = entradas ativas com `weekday === dow`, convertidas em itens `{ source: 'regular' }`.
3. `applicable` = exceções ativas com `startDate ≤ date ≤ endDate`.
4. Ordenar `applicable` de **menos** para **mais** específica, e aplicar em sequência (a última vence):
   - Pontuação: `+2` se `scope.communityId` definido; `+1` se `scope.types` não vazio.
   - Empate: período **mais largo** primeiro (o mais curto vence); novo empate: `createdAt` mais antigo primeiro.
5. Para cada exceção:
   - **`cancel`**: remove todos os itens (de qualquer origem) que casam com `scope`.
   - **`replace`**: remove os itens que casam com `scope` e adiciona `items` cujo `weekdays` contém `dow` (ou está vazio).
   - **`add`**: adiciona `items` cujo `weekdays` contém `dow` (ou está vazio).
6. "Casar com `scope`" = (`scope.types` vazio **ou** contém `item.type`) **e** (`scope.communityId` ausente **ou** igual a `item.communityId`).
7. Ordenar o resultado pelo primeiro `slot.start`. Cada item sai com `isException`, `exceptionId?` e `exceptionTitle?`.

**Casos de teste obrigatórios** (mínimo): dia sem exceção · exceção `replace` no período e fora dele · `add` sem remover nada · `cancel` de um tipo · duas exceções sobrepostas (a mais específica vence) · exceção com `weekdays` restrito · exceção por comunidade que não afeta as outras · fronteiras (primeiro e último dia do período) · exceção inativa · `endDate < startDate` rejeitada pelo Zod · dia sem nenhuma entrada.

## Algoritmo: `livestreamState`

Função pura em `src/domain/livestream/livestream-state.ts`.

```ts
livestreamState(input: {
  now: Date; date: string; slot: TimeSlot; override?: LivestreamOverride;
  settings: { minutesBefore: number; minutesAfter: number };
}): 'live' | 'upcoming' | 'cancelled' | 'ended' | 'not_planned'
```

- `not_planned`: `slot.broadcastPlanned === false`.
- `cancelled`: existe override para `(slot._id, date)`.
- `live`: `now` entre `start − minutesBefore` e `start + minutesAfter` (no fuso fixo).
- `upcoming`: antes do início da janela. `ended`: depois do fim da janela.

Helper `nextBroadcast(now, resolvedDays, overrides)` procura a próxima faixa `upcoming` nos próximos 7 dias para exibir "Próxima transmissão: domingo, 19h30".

## Permissões

Função pura `can(user, action, resource)` em `src/domain/permissions/can.ts`. Ações: `read`, `create`, `update`, `publish`, `unpublish`, `archive`, `delete`. "Própria pastoral" = `resource.pastoralId ∈ user.pastoralIds`.

| Recurso | admin | secretary | liturgy | pascom | coordinator |
|---|---|---|---|---|---|
| Usuários | ✔ | | | | |
| `SiteSettings` | ✔ | | | | |
| Horários e exceções | ✔ | ✔ | ✔ | | |
| `LivestreamOverride` | ✔ | ✔ | ✔ | ✔ | |
| `Banner` | ✔ | ✔ | | ✔ | |
| `LinkItem` | ✔ | | | ✔ | |
| Eventos (série e edição) | ✔ | ✔ | ✔ | | só própria pastoral |
| `Post` | ✔ | ✔ | ✔ | ✔ | só própria pastoral |
| `Album` | ✔ | | | ✔ | só própria pastoral |
| `Community`, `Clergy` | ✔ | ✔ | | | |
| `Pastoral` (cadastro) | ✔ | ✔ | | | só a própria (editar) |
| Excluir definitivamente | ✔ | | | | |
| Ver `AuditLog` | ✔ | | | | |

Regras adicionais:
- Coordenador **não cria** conteúdo sem `pastoralId` próprio: o campo é preenchido e validado no servidor.
- Conteúdo sem pastoral (institucional) só por `admin`, `secretary`, `liturgy` ou `pascom`, conforme a tabela.
- Usuário `disabled` ou `invited` nunca passa em `can`.
- A tabela é testada **linha a linha** (teste parametrizado), incluindo o caso "coordenador A tenta editar recurso da pastoral B".

## Fluxos

1. **Login.** Google → sessão criada só se o e-mail existir em `User` com status `invited` ou `active` e `email_verified`. No primeiro acesso, ativar, gravar `googleSub`. Depois, casar por `googleSub`. Negar → `AuditLog login_denied` (sem dados pessoais além do e-mail normalizado em hash, ou apenas contador).
2. **Notícia.** `draft → published → archived`; `unpublish` volta a `draft`. Publicar dispara revalidação das páginas afetadas.
3. **Horário especial.** Criar exceção → **prévia dia a dia** (usa `resolveSchedule` para cada dia do período) → publicar. Ao fim do período, nada a fazer.
4. **Evento anual.** "Criar edição do ano seguinte" copia a anterior com datas vazias e `status: to_confirm`.
5. **Álbum.** Validar a URL (HTTPS, domínio permitido, sem credenciais na URL) → gravar → derivar `provider`. Servidor **não** faz requisição à URL.
6. **Transmissão.** Cálculo em tempo de renderização (com cache curto) usando `livestreamState`. Overrides revalidam a home e `/transmissao`.
7. **Linktree.** Ordem por `order`; público vê só itens dentro do período.

## Domínios permitidos para links de álbum (configurável em código)

`drive.google.com`, `photos.google.com`, `photos.app.goo.gl`, `1drv.ms`, `onedrive.live.com`. Outros (ex.: Dropbox) só entram por decisão registrada em ADR.

## Dados iniciais (seed)

Somente fatos já confirmados. O restante é `TODO(conteudo)`.

- **`SiteSettings`:** `youtubeChannelId = UC0drZ2N8GyS0KtcTpdG4Rjg` (validar no ambiente de desenvolvimento, ver ADR-0007); Instagram `@imaculadaconceicao_aq`; Diocese de Jardim; nome oficial a confirmar (ver `docs/08`).
- **`Community`:** Igreja Matriz; Comunidade Sagrada Família; Comunidade Santo Antônio; Comunidade São Pedro; Comunidade Nossa Senhora do Perpétuo Socorro (Rua Estevão Alves Corrêa, 1839, Bairro Alto). Total informado: 32 (restantes pendentes).
- **`ScheduleEntry` (Matriz):**
  - Missa, domingo: 08:30 e 19:30. A faixa das 19:30 tem `broadcastPlanned: true`. A das 08:30 fica `false` até confirmação.
  - Missa do Santíssimo, quinta: 19:30, tag `adoration_after_communion`, `broadcastPlanned: true`.
  - Confissão, quinta: 08:00–11:00 e 14:00–17:00 (local a confirmar).
  - Secretaria, segunda a sexta: 08:00–11:00 e 13:00–17:30 (vigente desde 03/11/2026).
  - Sábado e domingo: sem atendimento da secretaria.
- **`EventSeries` (sem edições futuras):** Novena e Festa da Padroeira (29/11 a 08/12), Cerco de Jericó, Trilha da Fé, Segue-me, Crisma, Inflama Jovem, Corpus Christi, Semana Nacional da Família. Edições de 2026 já realizadas podem ser cadastradas sem datas inventadas: só com o que está em `docs/08`.
