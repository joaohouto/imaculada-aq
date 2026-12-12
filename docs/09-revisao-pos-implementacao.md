# 09 · Revisão pós-implementação (Rodada B)

> Origem: relatório do agente e revisão das 34 telas (12/12/2026). Esta rodada **corrige erros, completa ações faltantes e sincroniza a documentação com o código**. Deve ser concluída **antes** do calendário litúrgico (`docs/10`), dos sacramentos (`docs/11`) e da auditoria final (E10b).
>
> Regra de trabalho: uma tarefa = um PR pequeno. Onde a tarefa muda comportamento documentado, atualizar o documento correspondente no mesmo PR.

## Decisões já tomadas pelo responsável

| Assunto | Decisão |
|---|---|
| Cancelamento de transmissão | **Removido** da interface. O agente remove também todo o código morto (ver R1-12) |
| Exclusão de horários e exceções | **Exclusão direta** (exceção ao princípio de arquivar), com salvaguardas (ver R1-07) |
| Sigla da entidade | **ABIMC**. Rota `/abimc`, com redirecionamento de `/abinc`. Documentos antigos que dizem ABINC são atualizados |
| Corpus Christi | Celebrado **na quinta-feira** |
| Interface | shadcn/ui + Phosphor Icons, formulários de criação em `Dialog`, avisos por toast (Sonner) |

## R1 · Erros e lacunas a corrigir

| ID | Tarefa | Critério de aceite |
|---|---|---|
| R1-01 | **Clone de edição anual sem datas.** "Criar edição de AAAA" cria a edição com `status: to_confirm` e **sem datas**. `startDate` passa a ser opcional apenas nesse status; ao confirmar, exige data. Corrigir `docs/03` (UC16) | Teste: clonar 2026→2027 não copia datas; edição sem data aparece como "data a confirmar" e não como "Realizado"; a Novena 2027 com datas de 2026 é apagada do banco |
| R1-02 | **Dados de teste e duplicados.** Remover a série "Teste", o evento "Teste 2027", o álbum "Festa da Padroeira" de teste, as notícias de teste e a comunidade duplicada ("Matriz" × "Igreja Matriz"). Criar `scripts/seed.ts` idempotente que **não** cria dados de teste | Banco de produção sem registros de teste; seed rodado duas vezes não duplica |
| R1-03 | **Data das gravações do YouTube.** Converter `published` do RSS para o fuso `America/Campo_Grande` antes de extrair a data | Teste com publicação `2026-12-12T01:30:00+00:00` exibe 11/12/2026 |
| R1-04 | **Ordem dos horários.** Ordenar por `HH:mm` numérico em todas as listas. Zod exige `HH:mm` com dois dígitos (`08:30`) e `start < end` | Teste: 08:30, 18:00, 19:30 aparecem nessa ordem; `8:30` é rejeitado |
| R1-05 | **WhatsApp e telefone.** Validar `https://wa.me/` seguido de 12 a 13 dígitos. **Parar de derivar o telefone** a partir do link; mostrar telefone só se cadastrado no campo próprio | Link `https://wa.me/` vazio é rejeitado no linktree e nas configurações; rodapé não exibe telefone derivado |
| R1-06 | **Usuários.** Seleção múltipla de pastorais por **nome**; botão "Salvar alterações"; ação **Reativar**; impedir desativar ou rebaixar o **último admin**; esconder o campo de pastorais quando o papel não usa | Teste de integração e e2e do bloqueio do último admin; coordenador sem pastoral exibe aviso |
| R1-07 | **Padrão de ações por entidade.** Toda lista segue **Editar · Arquivar/Restaurar · Excluir**, com "Mostrar arquivados". Tabela abaixo. `Excluir` só para admin, com confirmação que descreve o item e grava o **instantâneo do registro** no `AuditLog` (para recriar). **Exceção documentada:** horários e exceções de horário têm exclusão direta (ADR-0009) | Cada entidade da tabela tem as três ações (ou a exceção) e teste de permissão |
| R1-08 | **Notícias.** Botão **Editar** explícito; **Restaurar** para arquivadas; manter o fluxo "despublicar antes de arquivar"; `Excluir` só admin | Notícia arquivada tem ação visível; teste e2e do ciclo completo |
| R1-09 | **Álbuns.** Arquivar, restaurar, excluir. Mostrar "Google Drive" (não `google_drive`) e datas `dd/mm/aaaa` | Rótulos legíveis no painel e no site |
| R1-10 | **Rótulos e organização do painel.** Menu: "Faixa de aviso" (antes "Avisos") e "Notícias". Pastorais e Comunidades usam o mesmo `Dialog` de edição das demais telas. Comunidades: aceitar **link do Google Maps** para extrair coordenadas (opcional), e campos de telefone e observação | Nenhum formulário longo inline; coordenadas preenchidas a partir do link |
| R1-11 | **Editor de notícias.** Botões de **link** e **lista numerada**; capa **somente por envio** (sem digitar URL) com prévia; **texto alternativo obrigatório** para a capa e para imagens do corpo | Notícia sem alt na capa não publica; link inserido recebe `rel` seguro |
| R1-12 | **Remover o cancelamento de transmissão.** Apagar `LivestreamOverride` (model, repositório, serviço), o ramo `cancelled` de `livestreamState`, o UC15, os testes e e2e correspondentes e a rota/tela `/painel/transmissao` (a configuração da janela continua em Configurações). Texto público honesto: **"Transmissão prevista para as 19h30"** e **"Se a transmissão não começar, assista pelo YouTube"**; trocar o selo "Ao vivo" por "Transmissão prevista" dentro da janela | Nenhuma referência a `LivestreamOverride` no código; `docs/03`, `05`, `07` e ADR-0007 atualizados (ADR-0010) |
| R1-13 | **Linktree.** Botões padrão (Horários, Transmissão, Agenda, Fotos, Sacramentos, Instagram, WhatsApp válido). Botões com **data final** (o da camiseta da padroeira, cuja festa já passou). Rever o botão da camiseta: é um chamado de venda e entra na consulta à hospedagem (ADR-0006) | Nenhum botão expirado visível; sem link `wa.me/` vazio |
| R1-14 | **Mídia (`MediaAsset`).** Impedir excluir imagem **em uso** (ou listar onde é usada); definir quem vê o quê (coordenador só vê os próprios envios); validar tipo e tamanho **no servidor** (o WebP do navegador é só conveniência); página de uso do plano do Cloudinary | Teste de exclusão bloqueada; envio com tipo inválido contornando o navegador é rejeitado |
| R1-15 | **Avatar do Google.** Atualizar `/privacidade` e `docs/04` para citar `avatarUrl`; liberar a origem na CSP; fallback com iniciais se a imagem falhar | Política diz exatamente o que se guarda; nada quebra com a foto indisponível |
| R1-16 | **Site público (ajustes).** (a) Home no celular: reduzir o hero (cerca de 60% da altura) ou subir o cartão "Hoje" e a transmissão para acima da dobra. (b) "Hoje" em dia vazio mostra os próximos horários ("Amanhã, domingo: 8h30 e 19h30"). (c) `/horarios` mostra **todos** os tipos (missa, confissão, secretaria, visitação) e o nome "Missa do Santíssimo, com adoração após a comunhão". (d) Comunidade sem endereço mostra "Endereço a confirmar". (e) Notícia sem capa usa imagem padrão. (f) Hero: legibilidade da cursiva (peso maior) e correção do espaçamento no celular ("CON CEIÇÃO"). (g) Rodapé com créditos da Pascom e do designer, além do desenvolvedor | Capturas antes/depois em 390 px anexadas ao PR |
| R1-17 | **Conteúdo não fornecido.** Remover ou marcar `TODO(conteudo)` em: localização e "autonomia administrativa, financeira e patrimonial" da ABIMC, URL do Facebook (confirmar existência), "Desde 2026" dos padres (ocultar se a data for desconhecida), descrição da Pastoral do Dízimo e demais textos de pastorais sem revisão do coordenador, local do Inflama Jovem, horário de domingo da Comunidade do Perpétuo Socorro | Lista de itens confirmada pelo responsável antes do go-live |
| R1-18 | **Portão de produção.** O build de produção **falha** se houver `TODO(conteudo)` em rota pública (já previsto em E2) | Teste de CI comprova a falha |
| R1-19 | **Acessibilidade das trocas de UI.** Toasts com `aria-live` e permanência suficiente para leitura; ícones Phosphor em peso `regular` onde carregam significado e contraste mínimo 3:1; foco visível nos `Dialog` e retorno do foco ao fechar | axe sem violações nas telas com Dialog; checagem manual de teclado |
| R1-20 | **Hero com vídeo (Fase 2).** Documentar regras antes de implementar: respeitar `prefers-reduced-motion` (só a foto), vídeo mudo, botão de pausa, não carregar em economia de dados ou conexão lenta, foto como estado inicial, orçamento de LCP mantido | Regras registradas em `docs/04`; nenhuma implementação ainda |

### Ações por entidade (R1-07)

| Entidade | Editar | Arquivar/Restaurar | Excluir |
|---|---|---|---|
| Horário regular | ✔ | — | ✔ direta (ADR-0009) |
| Exceção de horário | ✔ | — | ✔ direta (ADR-0009) |
| Série de evento | ✔ | ✔ | admin |
| Edição de evento | ✔ | ✔ (cancelar) | admin |
| Notícia | ✔ | ✔ (após despublicar) | admin |
| Álbum | ✔ | ✔ | admin |
| Comunidade | ✔ | ✔ | admin |
| Pastoral | ✔ | ✔ | admin |
| Clero e atribuições | ✔ | ✔ | admin |
| Faixa de aviso | ✔ | ✔ | admin |
| Botão do linktree | ✔ | ✔ | admin |
| Usuário | ✔ | Desativar/Reativar | admin (exceto o último admin) |
| Mídia | — | — | ✔ se não estiver em uso |

## R2 · Sincronização da documentação (tarefa E11)

O código divergiu dos documentos. Atualizar **no mesmo PR** de cada mudança, e fechar com uma revisão geral:

| Documento | Atualizar |
|---|---|
| `AGENTS.md` | Exceção à regra de arquivar (horários e exceções); stack de UI; sigla ABIMC; remover referência ao cancelamento de transmissão |
| `docs/02` | UC15 removido; Linktree com ícone/banner e arrastar; calendário mensal na agenda; hero em tela cheia; rotas `/abimc` e redirecionamento |
| `docs/03` | Entidade `MediaAsset`; `avatarUrl` em `User`; remoção de `LivestreamOverride`; `startDate` opcional em `EventOccurrence` com `to_confirm`; novos campos de `SiteSettings` (Facebook, CNPJ, telefone); `Post.sacramentSlug` e `Post.expiresAt` (ver `docs/11`) |
| `docs/04` | shadcn/ui + Phosphor + Sonner; otimização de imagem no navegador e blur LQIP; regras do hero com vídeo |
| `docs/05` | Remover casos de cancelamento; incluir casos de ordenação, data do RSS no fuso, último admin, exclusão de mídia em uso |
| `docs/07` | Remover `LivestreamOverride` do runbook; ajustar fluxo "Transmissão não aparece" |
| `docs/08` | Sigla ABIMC; decisões novas (Corpus Christi na quinta, curadoria da liturgia) |
| ADRs novos | 0009 exclusão direta de horários · 0010 remoção do cancelamento de transmissão (substitui parte do 0007) · 0011 shadcn/ui + Phosphor + Sonner · 0012 `MediaAsset` e otimização de imagem · 0013 avatar do Google |

Critério de aceite: nenhuma tela, rota, entidade ou regra existe no código sem aparecer nos documentos, e nenhum documento descreve algo que foi removido.

## Revisão da Rodada B (checklist)

- [ ] R1-01 a R1-19 concluídas e demonstradas com capturas.
- [ ] `pnpm verify` e e2e verdes.
- [ ] Banco sem dados de teste.
- [ ] Documentação sincronizada (R2).
- [ ] Nenhum código ou documento menciona cancelamento de transmissão.
- [ ] Lista de conteúdo da R1-17 resolvida ou marcada `TODO(conteudo)`.
