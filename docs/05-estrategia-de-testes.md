# 05 · Estratégia de testes

Objetivo: confiar para publicar. Em um site paroquial, os erros mais caros são **horário errado**, **permissão errada** e **conteúdo malicioso publicado**. A estratégia concentra esforço aí.

## Pirâmide

| Nível | Ferramenta | O que cobre | Meta |
|---|---|---|---|
| Unitário (domínio) | Vitest | `resolveSchedule`, `livestreamState`, `nextBroadcast`, `can`, slug, validação de link de álbum, datas civis | Cobertura de linhas e ramos ≥ **95%** em `src/domain` |
| Unitário (schemas e utilitários) | Vitest | Schemas Zod, sanitizador, helpers | ≥ 85% |
| Integração | Vitest + MongoDB em memória (ou contêiner) | Repositórios, serviços, auditoria, revalidação | Todo serviço de escrita tem teste feliz e de falha |
| Componentes | Vitest + Testing Library | Componentes com lógica (filtros, player de fachada, `ScheduleList`) | Casos principais e acessibilidade básica |
| End-to-end | Playwright | Fluxos críticos no navegador | Lista abaixo |
| Acessibilidade | axe (via Playwright) + checklist manual | Todas as páginas públicas e telas principais do painel | 0 violações sérias/críticas |
| Contraste de tokens | Vitest | Pares de cor declarados (`docs/01`) | Falha o build se quebrar |
| Desempenho | Lighthouse CI | Home, Horários, Agenda, Notícia | Orçamentos de `docs/04` |

Cobertura global mínima: **75%**. Cobertura não substitui análise de casos: os casos obrigatórios abaixo valem mais que o percentual.

## Princípios

- **Domínio primeiro, teste primeiro.** Para funções puras, escrever o teste antes.
- **Relógio injetado.** Nenhum teste depende da hora real. Passar `now` como parâmetro; em e2e, fixar o relógio.
- **Fuso explícito.** Testar o virar do dia, a meia-noite e o fuso `America/Campo_Grande`. Rodar a suíte também com `TZ=UTC` e `TZ=America/Sao_Paulo` para provar que nada depende do fuso da máquina.
- **Dados de teste com fábricas** (`tests/factories`), nunca dados reais de pessoas.
- **Testes determinísticos e independentes.** Banco limpo a cada arquivo de teste de integração.
- **Sem rede externa.** O RSS do YouTube e o Cloudinary são simulados (mock/servidor fake).
- **Um bug corrigido = um teste de regressão.**

## Casos obrigatórios por área

### Horários (`resolveSchedule`)

Ver lista em `docs/03`. Acrescentar: semana inteira da Novena (exceção `add` com terço e missa todos os dias) convivendo com o horário dominical regular; exceção `cancel` da confissão em feriado; duas exceções que se sobrepõem em comunidades diferentes; dia em que a exceção termina e o regular volta.

### Transmissão (`livestreamState`)

`not_planned` · `cancelled` · `live` exatamente em `start − 15 min` e `start + 90 min` (bordas inclusivas, definir e documentar) · `upcoming` um minuto antes da janela · `ended` um minuto depois · virada de dia · override de outro dia não afeta · `nextBroadcast` pulando dias sem transmissão e ignorando faixas canceladas.

### Permissões (`can`)

Teste **parametrizado** com a tabela inteira de `docs/03` (papel × recurso × ação). Casos explícitos: coordenador da pastoral A **não** lê rascunho nem edita recurso da pastoral B · coordenador sem pastoral não cria nada · usuário `disabled` nega tudo · papel desconhecido nega · conteúdo sem pastoral exige papel institucional.

### Link de álbum

Aceita os domínios permitidos em HTTPS. Rejeita: `http://`, domínios fora da lista, `javascript:`, `data:`, URL com usuário e senha (`user:pass@`), subdomínio enganoso (`drive.google.com.evil.com`), maiúsculas e espaços (normalizar), URL vazia, URL gigante.

### Sanitização de HTML

Remove `<script>`, `on*=`, `javascript:` em links, `<iframe>` e `<style>`; preserva título, parágrafo, lista, link, ênfase, imagem hospedada em origem permitida; força `rel="noopener noreferrer"` em links externos.

### Slug

Acentos, cedilha, espaços, pontuação, título só com símbolos, colisão (sufixo numérico), imutabilidade após publicar.

### Datas e fuso

Dia da semana de uma data civil, comparação de períodos inclusivos, conversão `now → data civil local` perto da meia-noite.

### Auth

E-mail desconhecido · e-mail não verificado · usuário `disabled` com sessão aberta cai na próxima requisição · primeiro login grava `googleSub` · login posterior casa por `googleSub` mesmo com e-mail alterado · `ADMIN_EMAILS` cria apenas o primeiro admin.

### Integração com YouTube

RSS válido · RSS vazio · RSS malformado · tempo esgotado · resposta com tamanho excessivo. Em todos os casos de falha, a página renderiza sem gravações e sem erro.

## Testes de integração (serviços)

Para cada serviço de escrita: (1) caminho feliz com `AuditLog` criado e revalidação solicitada; (2) negado por permissão; (3) entrada inválida; (4) conflito (ex.: slug duplicado, `(seriesId, year)` duplicado); (5) recurso inexistente.

## End-to-end (Playwright)

Lista mínima de fluxos, cada um mapeado a um caso de uso de `docs/02`:

1. **Visitante** vê horários de hoje na home (UC01), com relógio fixado em domingo e em quinta.
2. **Transmissão** aparece na janela e some fora dela (UC02) e com cancelamento (UC03).
3. **Agenda** mostra "data a confirmar" para série sem edição futura (UC04).
4. **Fotos**: filtrar por ano e abrir o link em nova aba (UC05).
5. **Login negado** para e-mail não cadastrado (UC10).
6. **Admin** convida usuário e o usuário (simulado) entra (UC11).
7. **Coordenador** publica notícia da própria pastoral e vê no site; **não** consegue acessar edição de outra pastoral por URL direta (UC12).
8. **Secretaria** cria exceção de horário, vê a prévia e confirma que o site público mostra o horário especial (UC13).
9. **Pascom** cadastra álbum válido e tem link inválido rejeitado (UC14); marca cancelamento de transmissão (UC15).
10. **Despublicar** remove do site (UC18).
11. **Usuário desativado** perde acesso imediatamente (UC19).

Login Google em e2e: usar um **provedor de autenticação simulado** habilitado só em ambiente de teste (variável de ambiente), nunca contra o Google real e nunca ativável em produção (teste garante que a flag é rejeitada quando `NODE_ENV=production`).

## Acessibilidade

- axe em todas as rotas públicas e nas telas principais do painel, em larguras de 360 px e 1280 px.
- Teste de navegação por teclado nos fluxos 1, 4 e 7.
- Checklist manual por épico: foco visível, ordem de tabulação, leitor de tela em home, horários e uma tela de formulário.

## Segurança (automatizada e manual)

- Testes de IDOR (acesso por ID a recurso de outra pastoral) nos serviços e via e2e.
- Teste de que rotas `/painel/**` e actions retornam 401/403 sem sessão.
- Teste de CSP/cabeçalhos (presença).
- Revisão manual com checklist na tarefa E10-3.

## CI

Executa em todo PR: `lint` → `typecheck` → `test` (unitário + integração + contraste) → `build` → `e2e` → axe. Lighthouse CI na branch principal. PR só entra com tudo verde. Detalhes em `docs/07`.

## Definição de "testado" para uma tarefa

Critérios de aceite têm teste correspondente; ramos de erro cobertos; nenhum teste ignorado (`skip`) sem comentário e issue; sem `console.error` não tratado durante os testes.
