# 02 · Seções, rotas e casos de uso

## Atores

| Ator | Quer |
|---|---|
| Paroquiano | Saber horários, ver o que vem aí, assistir à missa, rever fotos |
| Família (catequese, batismo, casamento) | Entender requisitos e quem procurar |
| Visitante ou turista | Saber quando visitar, regras, história, como chegar |
| Coordenador de pastoral | Publicar notícias, eventos e álbuns **da própria pastoral** |
| Pascom | Gerir álbuns, links, avisos e transmissão |
| Secretaria | Manter horários, exceções, comunidades |
| Liturgia | Manter horários litúrgicos e exceções |
| Admin | Usuários, configurações, log |

## Navegação

Principal (máx. 6 itens, pensando no celular): **Início · Horários · Agenda · Fotos · A Paróquia · Contato**.
"A Paróquia" agrupa: História, A Matriz e visitação, Párocos, Comunidades, Pastorais, ABINC, Sacramentos. O rodapé repete atalhos úteis, contatos, redes, política de privacidade e créditos (Pascom e designer).

## Mapa de rotas

| Rota | Conteúdo | Origem |
|---|---|---|
| `/` | Aviso, "Hoje", transmissão, próximos eventos, notícias, atalhos | Banco |
| `/horarios` | Missas, confissões, secretaria, por comunidade; exceções em destaque | Banco |
| `/agenda` | Lista de eventos futuros e do ano, com filtros | Banco |
| `/agenda/[serie]/[ano]` | Página da edição (data, local, programação, álbum associado) | Banco |
| `/noticias` · `/noticias/[slug]` | Lista e leitura | Banco |
| `/fotos` | Álbuns com filtros; **cada card abre o Drive em nova aba** | Banco |
| `/transmissao` | Player, mensagem quando não há live, últimas gravações | Banco + YouTube |
| `/a-paroquia/historia` | Linha do tempo, padroeira, redentoristas | MDX |
| `/a-paroquia/matriz` | A Matriz + **visitação** (horários, regras, como chegar) | MDX + Banco |
| `/a-paroquia/paroco` | Pároco atual e histórico | Banco |
| `/comunidades` · `/comunidades/[slug]` | Lista, página com endereço, mapa e horários | Banco |
| `/pastorais` · `/pastorais/[slug]` | Pastorais, movimentos e serviços | Banco |
| `/abinc` | Missão, como doar (itens), campanhas, cursos | MDX + Banco (posts da categoria ABINC) |
| `/sacramentos` · `/sacramentos/[slug]` | Um por sacramento + exéquias | MDX |
| `/contato` | Secretaria, WhatsApp, endereço, mapa | Banco (`SiteSettings`) |
| `/links` | Linktree da bio do Instagram | Banco |
| `/privacidade` | Política de privacidade e de uso de imagem | MDX |
| `/painel/**` | Área restrita | Banco |
| `/sitemap.xml` · `/robots.txt` | SEO | Gerado |

Slugs de sacramentos (sem acento): `batismo`, `eucaristia`, `crisma`, `confissao`, `uncao-dos-enfermos`, `matrimonio`, `ordem`, `exequias`. Exéquias e missa de sétimo dia não é sacramento, mas as famílias a procuram muito, por isso fica na mesma seção.

## Home: composição por prioridade

1. **Aviso** (faixa editável, com início e fim; some sozinha).
2. **Hoje**: horários do dia (já com exceções aplicadas). Se houver transmissão na janela, o player aparece em destaque; se a Pascom marcou cancelamento, mensagem "Hoje não haverá transmissão"; se não, a próxima transmissão prevista.
3. **Próximos eventos** (3 a 4), com "data a confirmar" para anuais ainda sem edição.
4. **Últimas notícias** (3).
5. **Atalhos**: Sacramentos, Visite a Matriz, ABINC, Fotos recentes.
6. Rodapé.

## Especificação por página (resumo)

- **Horários:** agrupado por tipo (Missas, Confissões, Secretaria, Visitação) e depois por dia da semana. Exceções ativas ou próximas (próximos 14 dias) aparecem em destaque com o período. Seletor de comunidade. Texto: "Atualizado em ..." (data da última alteração).
- **Agenda:** futuros primeiro; filtro por categoria e por pastoral; seção "Acontece todo ano" com séries sem edição futura, mostrando "data a confirmar" e o mês típico. Evento passado mostra "Realizado" e o álbum, se houver.
- **Fotos:** filtros por ano, evento, pastoral, comunidade e busca por texto; ordenação por data (mais recente primeiro); paginação ou "carregar mais". Card com capa, título, data, evento, fotógrafo e ícone do provedor. Se `containsMinors`, mostra aviso discreto sobre uso de imagem. O link abre em nova aba com `rel="noopener noreferrer"`.
- **Transmissão:** fachada com imagem de capa que só carrega o player ao clique; botão "Assistir no YouTube" sempre visível; "Últimas gravações" (feed RSS do canal, com cache); mensagem clara quando não há transmissão.
- **A Matriz e visitação:** história resumida, arquitetura, após a reforma de 2026 (descrever o presbitério atual; ver `docs/08`), horários de visitação (do banco), regras de conduta e traje (MDX), acessibilidade física, mapa e como chegar.
- **Sacramentos:** estrutura fixa por página: o que é · quem pode receber · documentos · preparação · como se inscrever · quem procurar na secretaria. Sem formulário; contato via secretaria/WhatsApp.
- **ABINC:** missão, o que recebe (roupas, alimentos, agasalhos), onde e quando entregar, cursos de artesanato, campanhas ativas (posts da categoria `abinc` fixados), contato. **Sem dados de beneficiários e sem doação financeira.**
- **Comunidades:** nome, endereço, mapa, horários próprios (do banco), coordenador (se houver consentimento).

## Estados que toda página pública trata

Carregando (quando aplicável), vazio (com convite à ação), erro (mensagem útil e link de volta), 404 amigável com atalhos, e página de manutenção.

## SEO e dados estruturados

- `metadata` por página (título, descrição, OG, canonical), `sitemap.xml`, `robots.txt`.
- JSON-LD: `CatholicChurch` (home e Matriz, com endereço, coordenadas e horários de abertura quando aplicável), `Event` (edições confirmadas), `Article` (notícias), `BreadcrumbList`.
- URLs estáveis; slugs imutáveis depois de publicados.

## Casos de uso (viram testes de aceitação)

Formato: **Dado/Quando/Então**.

### Públicos

- **UC01 · Ver horários de hoje.** Dado um dia com horários regulares, quando abro a home, então vejo os horários daquele dia. Dado um dia dentro de uma exceção ativa, então vejo os horários da exceção com a marcação "horário especial".
- **UC02 · Assistir à missa ao vivo.** Dado um horário com `broadcastPlanned` e `now` dentro da janela (15 min antes até 90 min depois, configurável) e sem cancelamento, quando abro a home ou `/transmissao`, então vejo o player. Fora da janela, vejo a próxima transmissão e as gravações.
- **UC03 · Saber que não haverá transmissão.** Dado um `LivestreamOverride` de cancelamento para aquele horário e data, então o player não aparece e a mensagem "Hoje não haverá transmissão" é exibida.
- **UC04 · Ver o que vem aí.** Dada a agenda, então vejo eventos futuros por data; séries anuais sem edição futura aparecem como "data a confirmar".
- **UC05 · Achar fotos de um evento.** Quando filtro por ano e evento, então vejo os álbuns correspondentes e, ao clicar, o Drive abre em nova aba.
- **UC06 · Planejar a visita.** Em `/a-paroquia/matriz`, vejo dias e horários de visitação, regras e mapa. Exceções que afetam a visita aparecem em destaque.
- **UC07 · Entender um sacramento.** Em `/sacramentos/[slug]`, vejo requisitos, documentos, preparação e quem procurar.
- **UC08 · Ler uma notícia.** Notícia publicada abre por slug, com título, data, autor, pastoral e imagem de capa; despublicada ou arquivada retorna 404.
- **UC09 · Usar o linktree.** `/links` mostra apenas os botões com início ≤ hoje ≤ fim, na ordem definida.

### Painel

- **UC10 · Login.** Quem tem e-mail cadastrado entra com Google. E-mail desconhecido ou usuário desativado vê "Acesso não autorizado" e nenhuma sessão é criada.
- **UC11 · Convidar usuário.** Admin cadastra e-mail, papel e pastorais. No primeiro login, a conta é ativada e o identificador Google é gravado.
- **UC12 · Publicar notícia.** Coordenador cria rascunho e publica a notícia **da própria pastoral**; tentar publicar em outra pastoral retorna 403. A publicação aparece no site sem novo deploy.
- **UC13 · Criar horário especial.** Secretaria cria exceção com período e vê a **prévia dia a dia**; ao fim do período, o horário regular volta sozinho.
- **UC14 · Cadastrar álbum.** Pascom informa título, data, evento (opcional), link e capa. Links fora dos domínios permitidos são rejeitados.
- **UC15 · Avisar "sem transmissão".** Pascom, secretaria, liturgia ou admin marca o cancelamento para uma data; é desfeito pelo mesmo botão.
- **UC16 · Criar edição anual.** Em uma série de evento, "Criar edição de 2027" copia a edição anterior sem datas, com status `a_confirmar`.
- **UC17 · Atualizar o linktree.** Pascom reordena botões e define início e fim; botões fora do período não aparecem.
- **UC18 · Despublicar rapidamente.** Qualquer autor ou admin despublica conteúdo; a página pública some e o log registra.
- **UC19 · Desativar usuário.** Admin desativa; a próxima requisição protegida do usuário é negada mesmo com sessão aberta.

## Institucional: responsáveis pelo conteúdo

| Página | Escreve | Revisa | Pendências |
|---|---|---|---|
| História | Pascom | Padre | Divergências listadas em `docs/08`; consultar Livro Tombo |
| A Matriz e visitação | Pascom + secretaria | Padre | Horários e regras de visita; fotos novas do altar reformado |
| Párocos | Secretaria | Padre | Histórico com datas |
| Comunidades | Secretaria | Padre | Lista completa (32 informadas, confirmar) |
| Pastorais | Cada coordenador | Pascom | Lista, contato, foto |
| ABINC | ABINC (via Pascom) | Padre | CNPJ, endereço, horários de recebimento |
| Sacramentos | Secretaria + padre | Padre | Requisitos, documentos, cursos |
