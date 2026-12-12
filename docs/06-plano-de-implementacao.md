# 06 · Plano de implementação

Como usar: pegue a próxima tarefa cujas dependências estão concluídas. Cada tarefa vira **um PR pequeno**. Ao fechar um épico, rode o **checklist de revisão do épico** e só então avance.

Legenda: **Dep.** = dependências · **Doc.** = leitura obrigatória · **Testes** = o que precisa existir ao fim.

## Visão geral e ordem

```
E0 Fundação
  └─ E1 Dados e acesso
       ├─ E2 Config e institucional
       ├─ E3 Horários ──► E4 Transmissão
       ├─ E5 Agenda
       ├─ E6 Notícias
       ├─ E7 Fotos
       └─ E8 Comunidades, pastorais, clero
            └─ E9 Home, aviso, linktree
                 └─ E10 Qualidade e entrega
```

E3 a E8 são independentes entre si depois de E1 (podem ser feitos em qualquer ordem; a ordem acima é a sugerida por valor para a paróquia). E9 depende dos dados de E3, E4, E5 e E6.

---

## E0 · Fundação

| ID | Tarefa | Aceite | Dep. | Doc. |
|---|---|---|---|---|
| E0-1 | **Scaffold do projeto.** Next.js + TS `strict`, Tailwind, ESLint, Prettier, Vitest, Playwright, estrutura de pastas de `docs/04`, `.nvmrc`, scripts `lint`, `typecheck`, `test`, `test:e2e`, `build`, `verify`. Preencher a tabela de comandos do `AGENTS.md`. | `pnpm verify` roda e passa em projeto vazio; regras de import entre camadas ativas no ESLint | — | AGENTS, 04 |
| E0-2 | **Validação de ambiente.** `src/lib/env.ts` com Zod; `.env.example` completo; falha clara quando falta variável. | App não sobe sem variável obrigatória; teste unitário do schema | E0-1 | 04, 07 |
| E0-3 | **CI.** GitHub Actions: lint, typecheck, testes, build, e2e, audit de dependências. Cache do pnpm. | PR com falha em qualquer etapa fica bloqueado; pipeline < 10 min | E0-1 | 05, 07 |
| E0-4 | **Tokens e layout base.** `tokens.css` e `tokens.ts`, fontes provisórias via `next/font`, layout com cabeçalho, rodapé, "pular para o conteúdo", `ArchFrame`, `Button`, página de teste visual `/dev/estilos` (bloqueada em produção). | Teste de contraste dos tokens passa; axe sem violações na página de estilos; foco visível | E0-1 | 01 |
| E0-5 | **Documentação viva.** `README.md` (como rodar), pasta `docs/adr/` com índice, modelo de ADR, modelos de issue e PR (com a Definição de Pronto). | README permite a um voluntário novo rodar o projeto do zero | E0-1 | AGENTS |

**Revisão E0:** CI verde em PR real · tokens centralizados (nenhuma cor hexadecimal solta fora de `tokens`) · README testado por alguém que não escreveu o código.

---

## E1 · Dados e acesso

| ID | Tarefa | Aceite | Dep. | Doc. |
|---|---|---|---|---|
| E1-1 | **Conexão e utilitários de teste.** Conexão Mongoose em singleton (segura para serverless), helper de banco em memória, fábricas de teste. | Teste prova que a conexão é reaproveitada entre chamadas; testes de integração isolados | E0-1 | 04, 05 |
| E1-2 | **Enums, schemas Zod e models:** `User`, `AuditLog`, `SiteSettings`. Repositórios correspondentes. | Índices criados; DTOs sem `_id` de Mongo; testes de repositório | E1-1 | 03 |
| E1-3 | **`can()` e testes parametrizados** da matriz completa. | Cobertura 100% de ramos; teste cobre cada célula da tabela de `docs/03` | E1-2 | 03, 05 |
| E1-4 | **Autenticação Google** conforme ADR-0004: allowlist, `googleSub`, `ADMIN_EMAILS`, bloqueio imediato de desativado, provedor simulado para e2e (inacessível em produção). Registrar a decisão da biblioteca no ADR. | Casos de auth de `docs/05` passam; e2e de login negado e permitido | E1-2, E1-3 | 04, ADR-0004 |
| E1-5 | **Serviço de auditoria** e utilitário `withAudit` para serviços de escrita. | Toda escrita de teste gera log; log sem IP | E1-2 | 03 |
| E1-6 | **Shell do painel.** Layout `/painel`, menu por papel, páginas 401/403, `noindex`, saída (logout). | Menu mostra só o permitido; acesso direto por URL é barrado no servidor | E1-4 | 02, 04 |
| E1-7 | **Gestão de usuários** (admin): convidar, editar papel e pastorais, desativar, reativar. | UC10, UC11, UC19 em e2e; auditoria registrada | E1-6 | 02, 03 |
| E1-8 | **Visualização do log** (admin) com filtro por tipo e data. | Só admin acessa; paginação | E1-5, E1-6 | 03 |

**Revisão E1:** autorização testada linha a linha · nenhum segredo em log ou repositório · primeiro admin criado só por variável de ambiente · desativar usuário comprovado em e2e.

---

## E2 · Configurações e institucional estático

| ID | Tarefa | Aceite | Dep. | Doc. |
|---|---|---|---|---|
| E2-1 | **`SiteSettings` no painel** (admin): contatos, endereço, redes, canal do YouTube, janela da transmissão. | Validação Zod; alteração revalida páginas que usam os dados | E1-6 | 03 |
| E2-2 | **Pipeline MDX** e componentes de conteúdo (título, citação, linha do tempo, aviso). | Página MDX de exemplo renderiza com tokens; `h1` único | E0-4 | 04, 01 |
| E2-3 | **Páginas MDX:** História, A Matriz e visitação (parte estática), ABINC (parte estática), Sacramentos (índice + 8 páginas com a estrutura fixa), Privacidade. Texto real só do que está em `docs/08`; o resto `TODO(conteudo)`. | Todas as rotas respondem 200; estrutura dos sacramentos idêntica; nenhum fato inventado | E2-2 | 02, 08 |
| E2-4 | **Cabeçalho, rodapé e navegação** conforme `docs/02`; página `/contato` a partir de `SiteSettings`. | Navegação por teclado; menu móvel acessível; créditos da Pascom e do designer no rodapé | E2-1, E0-4 | 02 |
| E2-5 | **SEO base:** `metadata`, `sitemap.xml`, `robots.txt`, JSON-LD `CatholicChurch`, imagem OG padrão. | Sitemap lista rotas públicas e exclui `/painel`; JSON-LD válido | E2-4 | 04 |

**Revisão E2:** páginas reais mostram `TODO(conteudo)` visível só em ambiente de desenvolvimento e **bloqueiam o build de produção** (teste que falha se restar marcador em rota pública) · links de redes e WhatsApp conferidos · axe verde.

---

## E3 · Horários

| ID | Tarefa | Aceite | Dep. | Doc. |
|---|---|---|---|---|
| E3-1 | **Domínio:** `resolveSchedule` e helpers de data civil e fuso, com todos os casos de `docs/03` e `docs/05`. **Teste primeiro.** | Cobertura ≥ 95%; suíte passa com `TZ=UTC` e `TZ=America/Sao_Paulo` | E0-1 | 03, 05 |
| E3-2 | **Models e repositórios** de `ScheduleEntry`, `ScheduleException`, `Community` (mínimo para referenciar). | Índices; validação Zod (faixas, `endDate ≥ startDate`) | E1-2 | 03 |
| E3-3 | **Painel de horários regulares:** CRUD por tipo, dia e faixas (inclui `broadcastPlanned` e tags). | Permissões de `docs/03`; auditoria; UC13 parcial | E3-2, E1-6 | 03 |
| E3-4 | **Painel de exceções com prévia dia a dia** (usa `resolveSchedule`). | Prévia idêntica ao que o site mostra; UC13 completo em e2e | E3-1, E3-3 | 02, 03 |
| E3-5 | **Páginas públicas:** `/horarios` e componente "Hoje" (reutilizável na home), bloco de visitação em `/a-paroquia/matriz`. | UC01 e UC06 em e2e com relógio fixado; exceção em destaque | E3-1, E3-2 | 02 |
| E3-6 | **Seed** dos horários confirmados (`docs/03`) e das comunidades conhecidas. | Script idempotente; roda em dev e preview | E3-2 | 03, 08 |

**Revisão E3:** nenhum cálculo de horário fora de `src/domain` · prévia do painel = site público · invalidação de cache testada · fuso verificado em CI.

---

## E4 · Transmissão

| ID | Tarefa | Aceite | Dep. | Doc. |
|---|---|---|---|---|
| E4-1 | **Domínio:** `livestreamState` e `nextBroadcast`. **Teste primeiro.** | Bordas da janela testadas; cobertura ≥ 95% | E3-1 | 03, 05 |
| E4-2 | **`LivestreamOverride`** (model, repositório, serviço) e botão "Hoje não haverá transmissão" no painel (e na tela de horários). | UC15 em e2e; desfazer funciona; revalida home e `/transmissao` | E4-1, E3-3 | 02 |
| E4-3 | **Integração YouTube:** fachada de player com clique (domínio de privacidade aprimorada) e leitor de RSS do canal com cache e falha segura. **Validar manualmente** o endereço de incorporação e o RSS (ADR-0007) e registrar o resultado no ADR. | Testes com RSS simulado (válido, vazio, malformado, tempo esgotado); nenhuma exceção chega à página | E2-1 | 04, ADR-0007 |
| E4-4 | **`/transmissao` e bloco na home.** | UC02 e UC03 em e2e; mensagem clara sem transmissão; botão para o YouTube sempre visível | E4-2, E4-3 | 02 |

**Revisão E4:** player só carrega após clique · falha do YouTube não derruba a página · documentado o comportamento do embed quando não há live (ADR-0007).

---

## E5 · Agenda

| ID | Tarefa | Aceite | Dep. | Doc. |
|---|---|---|---|---|
| E5-1 | **Models e serviços** de `EventSeries` e `EventOccurrence`, com derivação de "realizado" e "data a confirmar". | Unicidade `(seriesId, year)`; testes das derivações | E1-2 | 03 |
| E5-2 | **Painel:** CRUD de séries e edições (coordenador só na própria pastoral) e "Criar edição do próximo ano". | UC16 em e2e; permissões testadas | E5-1, E1-6 | 02, 03 |
| E5-3 | **Páginas públicas:** `/agenda` (filtros por categoria e pastoral) e `/agenda/[serie]/[ano]`. | UC04 em e2e; estado vazio com convite à ação | E5-1 | 02 |
| E5-4 | **JSON-LD `Event`** para edições confirmadas e seed das séries. | Dados estruturados válidos; seed sem datas inventadas | E5-3 | 04, 08 |

**Revisão E5:** nenhum estado "realizado" gravado no banco · séries sem edição aparecem como "data a confirmar".

---

## E6 · Notícias

| ID | Tarefa | Aceite | Dep. | Doc. |
|---|---|---|---|---|
| E6-1 | **Domínio e infraestrutura:** slug, sanitizador de HTML, `Post` (model, repositório, serviço) com estados `draft/published/archived`. | Suíte de sanitização e de slug de `docs/05` passa | E1-2 | 03, 05 |
| E6-2 | **Upload de imagens** (Cloudinary): assinatura no servidor, limites de tipo e tamanho, abstração `ImageStorage`. | Upload inválido rejeitado; testes com provedor simulado | E1-6 | 04, ADR-0005 |
| E6-3 | **Editor (Tiptap)** e telas do painel: listar, criar, editar, publicar, despublicar, arquivar. Coordenador só na própria pastoral. | UC12 e UC18 em e2e; teste de IDOR | E6-1, E6-2 | 02, 03 |
| E6-4 | **Páginas públicas** `/noticias` e `/noticias/[slug]`, OG, JSON-LD `Article`, revalidação. | UC08 em e2e; despublicada retorna 404 | E6-1 | 02, 04 |
| E6-5 | **Categoria ABINC:** notícias fixadas e bloco "Campanhas" em `/abinc`. | Posts `abinc` fixados aparecem na página da ABINC | E6-4, E2-3 | 02 |

**Revisão E6:** nenhum HTML sem sanitizar chega à tela · coordenador não alcança nada de outra pastoral · imagens passam pela abstração.

---

## E7 · Fotos

| ID | Tarefa | Aceite | Dep. | Doc. |
|---|---|---|---|---|
| E7-1 | **Domínio:** validação e normalização de link de álbum. **Teste primeiro.** | Todos os casos de `docs/05` | E0-1 | 03, 05 |
| E7-2 | **`Album`:** model, repositório, serviço e painel (cadastro, edição, arquivamento; lembrete de compartilhamento do Drive). | UC14 em e2e; coordenador só na própria pastoral | E7-1, E6-2 | 02, 03 |
| E7-3 | **`/fotos`** com filtros (ano, evento, pastoral, comunidade, texto), paginação, aviso `containsMinors`. | UC05 em e2e; link abre em nova aba com `rel` seguro | E7-2, E5-1 | 02 |

**Revisão E7:** servidor nunca faz requisição ao link do álbum · filtros refletidos na URL (compartilháveis).

---

## E8 · Comunidades, pastorais e clero

| ID | Tarefa | Aceite | Dep. | Doc. |
|---|---|---|---|---|
| E8-1 | **Comunidades:** painel e páginas públicas (endereço, mapa, horários próprios). | Horários da comunidade vêm de `resolveSchedule`; link para mapa | E3-2, E1-6 | 02, 03 |
| E8-2 | **Pastorais:** painel (coordenador edita a própria) e páginas públicas; contato só com consentimento. | Contato oculto sem `contactConsent`; teste cobre | E1-6 | 02, 03 |
| E8-3 | **Clero e atribuições:** painel e `/a-paroquia/paroco` derivado das atribuições. | Pároco atual = atribuição aberta; histórico ordenado por data | E1-6 | 03 |

**Revisão E8:** nenhum dado pessoal exibido sem base clara · fotos de pessoas só com autorização (ver `docs/08`).

---

## E9 · Home, aviso e linktree

| ID | Tarefa | Aceite | Dep. | Doc. |
|---|---|---|---|---|
| E9-1 | **`Banner`:** CRUD e exibição com período. | Some sozinho após `endDate`; tom `alert` com contraste testado | E1-6 | 02, 03 |
| E9-2 | **`LinkItem` e `/links`:** CRUD, reordenação, períodos. | UC17 em e2e; página leve e acessível | E1-6 | 02 |
| E9-3 | **Home** conforme composição de `docs/02`. | UC01, UC02, UC03, UC04 verificados na home; Lighthouse dentro do orçamento | E3-5, E4-4, E5-3, E6-4, E9-1 | 02, 04 |

**Revisão E9:** a home continua útil quando qualquer bloco falha ou está vazio · estados vazios com convite à ação.

---

## E10 · Qualidade e entrega

| ID | Tarefa | Aceite | Dep. | Doc. |
|---|---|---|---|---|
| E10-1 | **Auditoria de acessibilidade:** axe em todas as rotas, teclado e leitor de tela nos fluxos principais; correções. | 0 violações sérias ou críticas; checklist manual preenchido no PR | E9-3 | 01, 05 |
| E10-2 | **Desempenho:** Lighthouse CI, ajustes de imagem, JavaScript e fontes. | Orçamentos de `docs/04` atendidos | E9-3 | 04 |
| E10-3 | **Revisão de segurança:** checklist (cabeçalhos/CSP, IDOR, sanitização, SSRF, segredos, dependências, permissões do Atlas). | Checklist assinado; achados corrigidos ou registrados | E9-3 | 04 |
| E10-4 | **Backup e restauração:** script agendado e **teste de restauração** documentado. | Restauração executada com sucesso em banco de teste | E1-1 | 07 |
| E10-5 | **Produção:** domínio, DNS, variáveis, Google OAuth em modo de produção, monitoramento e alertas de uso (Atlas, Cloudinary). | Deploy de produção com checklist de `docs/07` completo | E10-1…E10-4 | 07 |
| E10-6 | **Passagem de bastão:** runbook, guia de uma página para coordenadores ("como publicar uma notícia"), guia da secretaria ("como mudar um horário"), lista de contas e responsáveis. | Alguém fora do desenvolvimento executa as tarefas só com os guias | E10-5 | 07, 08 |

**Revisão E10 (go-live):** todos os `TODO(conteudo)` resolvidos nas páginas públicas · política de privacidade publicada · termo de uso de imagem revisado pelo padre · domínio com titular institucional · backup restaurado com sucesso · segundo administrador cadastrado.

---

## Checklist de revisão de épico (usar em todos)

- [ ] Todos os critérios de aceite do épico atendidos e demonstrados.
- [ ] `pnpm verify` e e2e do épico verdes no CI.
- [ ] Permissões: nenhuma ação protegida sem `can()` no servidor; teste de acesso negado existe.
- [ ] Auditoria: toda escrita gera `AuditLog`.
- [ ] Segurança: nenhuma entrada sem Zod; nenhum HTML sem sanitização; nenhum segredo no código.
- [ ] Acessibilidade: axe sem violações sérias; teclado e foco verificados; contraste conferido.
- [ ] Celular: telas conferidas em 360 px.
- [ ] Cache: invalidação das páginas afetadas testada.
- [ ] Documentação atualizada (`AGENTS.md`, `docs/`, ADR se houve decisão nova).
- [ ] Conteúdo: nenhum fato inventado; pendências registradas em `docs/08`.
- [ ] Demonstração curta (capturas ou vídeo) anexada ao PR de fechamento do épico.

## Fase 2 (não iniciar sem decisão explícita)

1. Calendário litúrgico calculado (algoritmo da Páscoa e datas móveis, calendário-base conferido com a CNBB, santos e devoções) e tema de acento por tempo litúrgico.
2. Módulo reutilizável da Novena (programação dia a dia a partir de dados estruturados).
3. Feed `.ics` por camada.
4. Painel de acervo (links quebrados, eventos realizados sem álbum).
5. Solicitação de visita para grupos (exige decisão de LGPD antes).
6. **Vídeo aéreo em loop no Hero da Home:** substituir `/foto-area.webp` por `<video autoPlay muted loop playsInline poster="/foto-area.webp">` (WebM/MP4 sem áudio, otimizado < 5 MB), respeitando `prefers-reduced-motion` (exibir apenas o `poster` estático).
7. **Galeria de fotos da Matriz e Tour 360º:** galeria institucional da Igreja Matriz e visualização interativa de panoramas equirretangulares (2:1) hospedados no Cloudinary (`f_auto,q_auto`). Renderização sob demanda via `next/dynamic` (`ssr: false`) com **fachada de clique para abrir** (mesmo padrão da transmissão ao vivo, sem pesar o carregamento inicial), usando visualizador leve open-source (ex.: **Photo Sphere Viewer** para tour com hotspots entre ambientes e giroscópio no celular, ou **Pannellum** para panoramas simples).
