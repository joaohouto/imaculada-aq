# 00 · Visão geral

## Contexto

A Paróquia Nossa Senhora da Imaculada Conceição (Aquidauana-MS, Diocese de Jardim, Decanato Pantaneira) hoje concentra a comunicação no Instagram (`@imaculadaconceicao_aq`, mais de mil publicações). Informação essencial como horário da secretaria, horários de missa e mudanças de data fica enterrada no feed, não aparece no Google e não é acessível a leitores de tela.

O site passa a ser a **fonte da verdade**. O Instagram aponta para ele (via `/links`).

## Objetivos

1. Centralizar informação oficial: horários, agenda, contatos, institucional.
2. Dar autonomia a pastorais, secretaria, liturgia e Pascom para publicar sem depender de uma pessoa só.
3. Organizar o acervo de fotos da Pascom por evento e ano, sem hospedar as fotos (os álbuns ficam no Drive).
4. Integrar a transmissão das missas no YouTube.
5. Funcionar bem no celular, incluindo para pessoas mais velhas.
6. Ser fácil de manter por voluntários que entram e saem: código documentado, testado e com custo de hospedagem próximo de zero.

## Público

Paroquianos · famílias de catequese, Crisma e batismo · jovens · visitantes e turistas · agentes de pastoral · quem procura a ABINC.

## Escopo

### Dentro (MVP)

| Área | Resumo |
|---|---|
| Home | Aviso, horários de hoje, transmissão, próximos eventos, notícias |
| Horários | Missas, confissões, secretaria, visitação, com exceções por período |
| Agenda | Eventos paroquiais anuais (série + edição por ano) |
| Notícias | Publicação direta, sem aprovação |
| Fotos | Listagem filtrada de álbuns; o card leva direto ao Drive |
| Transmissão | Player do YouTube com janela por horário e aviso manual de cancelamento |
| Institucional | História, Matriz e visitação, párocos, comunidades, pastorais, ABINC |
| Sacramentos | Páginas estáticas (texto no repositório) |
| Contato | Secretaria, WhatsApp, endereço, mapa |
| Linktree | `/links` para a bio do Instagram |
| Painel | Login Google, papéis, CRUDs, log de auditoria |

### Fora (não implementar)

PWA · lista de transmissão no WhatsApp · importação de álbuns por planilha · pagamento ou ofertas online · loja/camisa · formulários que guardam dados pessoais · página própria de álbum · aprovação de notícias · outros idiomas.

### Fase 2 (somente documentado, não construir agora)

Calendário litúrgico calculado (Páscoa e datas móveis, santos, memórias) · tema de cor por tempo litúrgico · módulo reutilizável da Novena · feed `.ics` · painel de acervo (links quebrados, eventos sem álbum) · solicitação de visita para grupos.

## Princípios

- **Informação antes de enfeite.** Quem abre o site quer saber "que horas é a missa".
- **Texto é texto.** Nada de informação essencial só em imagem.
- **O que muda vai para o banco; o que dura vai para o repositório.** Ver `docs/04`.
- **Simples de operar.** Se uma funcionalidade exige rotina manual frequente ou serviço pago, ela precisa de justificativa.
- **Privacidade por padrão.** Coletar o mínimo; menores de idade não aparecem identificados.

## Fontes de verdade

| Assunto | Onde |
|---|---|
| Fatos (horários, nomes, história) | `docs/08-conteudo-e-pendencias.md` |
| Regras de negócio e dados | `docs/03-modelo-de-dados.md` |
| Decisões técnicas | `docs/adr/` |
| O que fazer e em que ordem | `docs/06-plano-de-implementacao.md` |

## Glossário PT ↔ EN

Código em inglês, interface em português. Use sempre estes pares.

| Português (interface) | Inglês (código) |
|---|---|
| Horário | `ScheduleEntry` |
| Faixa de horário | `TimeSlot` |
| Exceção de horário | `ScheduleException` |
| Missa · Confissão · Secretaria · Visitação · Adoração | `mass` · `confession` · `office` · `visit` · `adoration` |
| Transmissão | livestream |
| Aviso de cancelamento da transmissão | `LivestreamOverride` |
| Aviso (faixa no topo) | `Banner` |
| Série de evento (o evento que se repete) | `EventSeries` |
| Edição (a ocorrência de um ano) | `EventOccurrence` |
| Notícia | `Post` |
| Álbum | `Album` |
| Pastoral, movimento ou serviço | `Pastoral` |
| Comunidade | `Community` |
| Pároco, vigário, diácono | `Clergy`, `ClergyAssignment` (`parish_priest`, `parochial_vicar`, `deacon`) |
| Link do linktree | `LinkItem` |
| Configurações do site | `SiteSettings` |
| Papéis: administrador, secretaria, liturgia, Pascom, coordenador | `admin`, `secretary`, `liturgy`, `pascom`, `coordinator` |
| Log de auditoria | `AuditLog` |

## Pessoas e organizações citadas

- **Pascom** (Pastoral da Comunicação): mantém o site e as fotos.
- **ABINC** (Associação Redentorista Beneficente Imaculada Conceição): entidade que funciona na paróquia, recebe doações de roupas, alimentos e agasalhos e distribui a quem precisa. Tem página própria; **sem doação online**.
- **João Ribeiro** (Designer Católico): autor dos cartazes. Créditos no rodapé. Uso de artes e fontes depende da autorização dele.
- **Redentoristas (C.Ss.R./CSSR)**: congregação que conduz a paróquia.
