# AGENTS.md

Site da **Paróquia Nossa Senhora da Imaculada Conceição**, Aquidauana-MS (Diocese de Jardim).
Projeto mantido por voluntários da Pascom. Este arquivo é o ponto de entrada: leia-o inteiro antes de qualquer tarefa e consulte os documentos em `docs/` conforme a necessidade.

## O que estamos construindo

Um site público (horários, agenda, notícias, fotos, transmissão, institucional) e um painel restrito para coordenadores de pastoral, secretaria, liturgia e Pascom. Stack: **Next.js + TypeScript**, **MongoDB Atlas (Mongoose + Zod)**, **Cloudinary** (só imagens do site), **Vercel**, login **somente com Google** para e-mails previamente cadastrados.

## Ordem de leitura

| Quando | Leia |
|---|---|
| Sempre, no início | `docs/00-visao-geral.md` |
| Antes de qualquer UI | `docs/01-identidade-visual.md` |
| Antes de criar rotas ou telas | `docs/02-secoes-e-casos-de-uso.md` |
| Antes de tocar em dados ou permissões | `docs/03-modelo-de-dados.md` |
| Antes de estruturar código | `docs/04-arquitetura.md` |
| Antes de escrever testes | `docs/05-estrategia-de-testes.md` |
| Para saber **o que fazer agora** | `docs/06-plano-de-implementacao.md` |
| Antes de deploy, CI ou backup | `docs/07-deploy-e-operacao.md` |
| Quando faltar conteúdo ou houver dúvida de fato | `docs/08-conteudo-e-pendencias.md` |
| Para entender uma decisão | `docs/adr/` |

## Regras de ouro

1. **Nunca invente fatos.** Horários de missa, datas litúrgicas, história, nomes de padres, endereços e telefones só entram no código ou no texto se estiverem em `docs/08-conteudo-e-pendencias.md` ou forem fornecidos por um humano. Na falta, use o marcador `TODO(conteudo): <o que falta>` e siga em frente.
2. **Autorização no servidor, sempre.** Todo server action, route handler e função de acesso a dados protegido chama `can(user, action, resource)` (ver `docs/03`). Esconder botão na interface não conta. Não confie só no `proxy`/`middleware` do Next.
3. **Zod em toda fronteira.** Entrada de formulário, parâmetros de rota, resposta de API externa e variáveis de ambiente passam por schema Zod. Tipos TypeScript derivam do Zod (`z.infer`).
4. **Páginas e actions nunca importam model do Mongoose.** Só os repositórios em `src/server/repositories/` fazem isso. Repositórios devolvem objetos simples (DTOs) com `id` em string.
5. **Lógica de domínio é função pura** em `src/domain/` (horários, transmissão, permissões, slug, validação de link do Drive). Sem I/O, sem relógio global: receba `now` como parâmetro. Essas funções têm a maior cobertura de testes do projeto.
6. **Fuso e datas.** Fuso fixo `America/Campo_Grande`. Datas civis (dia sem hora) são strings `YYYY-MM-DD`; horários recorrentes são `HH:mm` local; só instantes reais (ex.: `publishedAt`) são `Date` em UTC.
7. **HTML vem sanitizado.** O corpo de notícias é sanitizado com lista de tags permitidas na gravação. Nunca use `dangerouslySetInnerHTML` com conteúdo que não passou pelo sanitizador.
8. **Dados pessoais mínimos (LGPD).** Não coletar nem guardar dados de menores, de beneficiários da ABIMC ou de inscritos em sacramentos. Formulários que guardam dados estão **fora do escopo**. Para a equipe do painel, armazenamos apenas nome, e-mail Google, `avatarUrl` (ADR-0013) e papel.
9. **Exclusão lógica.** Arquivar, não apagar. Exclusão definitiva só para `admin`, com registro de instantâneo no `AuditLog`. **Exceção documentada (ADR-0009):** horários regulares e exceções de horário têm exclusão direta pelos papéis autorizados.
10. **Toda alteração de conteúdo grava `AuditLog`.** Sem IP no log.
11. **Servidor nunca acessa o link de álbum (Drive etc.).** Só valida o domínio e guarda a URL. Isso evita SSRF.
12. **Acessibilidade é requisito, não polimento.** Contraste AA, foco visível, teclado, texto alternativo, `prefers-reduced-motion`.

## Fora do escopo (não implementar, não "adiantar")

PWA e service worker · lista de transmissão no WhatsApp · importação de álbuns por planilha · pagamento ou oferta online · loja da camisa · formulários que guardam dados pessoais · página própria de álbum (o card leva direto ao Drive) · aprovação de notícias · versões em outros idiomas · calendário litúrgico calculado e tema por tempo litúrgico (**fase 2**, só documentado).

## Convenções

- Interface construída com **shadcn/ui**, **Phosphor Icons** e toasts **Sonner** (ADR-0011). Cancelamento manual de transmissão foi removido (ADR-0010). Rota oficial da entidade beneficente: `/abimc` (com redirecionamento de `/abinc`).
- Idioma: **código, nomes de variáveis, coleções e campos em inglês**; **interface, mensagens de erro, conteúdo e documentação em português do Brasil**. O glossário PT↔EN está em `docs/00-visao-geral.md`.
- Gerenciador de pacotes: `pnpm`. Node na versão LTS vigente, fixada em `.nvmrc` e `engines`. Fixe versões exatas das dependências e registre no ADR quando uma escolha for relevante. Leia a documentação da versão instalada do Next.js antes de usar APIs de cache, `proxy`/`middleware` e Server Actions, que mudam entre versões.
- TypeScript em modo `strict`, sem `any` implícito. ESLint e Prettier obrigatórios no CI.
- Commits no padrão Conventional Commits (`feat:`, `fix:`, `docs:`, `test:`, `chore:`). Uma tarefa do plano = um PR pequeno.
- Nomes de arquivo em `kebab-case`. Componentes React em `PascalCase`. Um componente por arquivo.
- Comentários explicam o **porquê**; o **o quê** o código já diz.
- Textos da interface: frases curtas, verbos claros, tratamento "você", horário no formato `19h30`, data por extenso. Ver `docs/01`.

## Comandos

Definidos na tarefa **E0-1** e mantidos atualizados aqui. O agente deve preencher esta tabela ao criar o projeto:

| Objetivo | Comando |
|---|---|
| Instalar | `pnpm install` |
| Desenvolvimento | `pnpm dev` |
| Lint e formatação | `pnpm lint` · `pnpm format` · `pnpm format:check` |
| Checagem de tipos | `pnpm typecheck` |
| Testes unitários e de integração | `pnpm test` |
| Testes end-to-end | `pnpm test:e2e` |
| Build | `pnpm build` |
| Backup e restauração | `pnpm backup` · `pnpm restore <arquivo.enc> --confirm-restore` |
| Portão de produção (`TODO`/`draft`) | `pnpm check:gate` |
| Tudo que o CI roda | `pnpm verify` |

## Como trabalhar uma tarefa

1. Abra `docs/06-plano-de-implementacao.md`, escolha a próxima tarefa cujas dependências estão concluídas.
2. Leia os documentos citados na tarefa. Se algo for ambíguo ou contraditório, **pare e pergunte** em vez de decidir sozinho.
3. Escreva os testes descritos na tarefa **junto** com o código (para lógica de domínio, teste primeiro).
4. Rode `pnpm verify`. Só abra o PR com tudo verde.
5. Preencha o checklist de Definição de Pronto no PR e o checklist de revisão do épico quando fechá-lo.
6. Se tomou uma decisão técnica que não estava prevista, crie um ADR curto em `docs/adr/`.

## Definição de Pronto (vale para toda tarefa)

- [ ] Critérios de aceite da tarefa atendidos.
- [ ] Testes escritos e passando (`pnpm verify`).
- [ ] Sem `TODO` sem dono, exceto `TODO(conteudo)` documentado em `docs/08`.
- [ ] Permissões checadas no servidor e testadas (quando há ação protegida).
- [ ] Ação de escrita registra `AuditLog`.
- [ ] Tela revisada no celular (360 px) e por teclado; contraste conferido.
- [ ] Documentação afetada atualizada (este arquivo, `docs/` ou ADR).
- [ ] Nenhum segredo no repositório; variáveis novas em `.env.example` e na validação de ambiente.

## Quando parar e perguntar

- Qualquer fato de conteúdo que não esteja documentado.
- Mudança que contradiga um ADR aceito.
- Necessidade de nova dependência com impacto de segurança, licença ou custo.
- Qualquer coisa que pareça exigir coleta de dado pessoal, pagamento ou serviço pago.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
