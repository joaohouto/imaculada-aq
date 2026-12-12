# 11 · Páginas dos sacramentos (Rodada C)

> Pré-requisito: Rodada B concluída (`docs/09`). Este documento reorganiza as páginas de `/sacramentos` e define o **questionário de conteúdo** que a secretaria e o padre preenchem. O agente cuida da estrutura; **o conteúdo (requisitos, documentos, prazos) vem das respostas e nunca é inventado.**

## Problemas atuais

- Índice com oito cartões iguais, sem ajudar quem chega com uma necessidade concreta ("quero batizar meu filho").
- Páginas sem estrutura uniforme e quase todas com `TODO(conteudo)`.
- Informações que mudam (turmas abertas, prazos) não têm onde viver.
- Risco de afirmar algo canônico ou diocesano que a paróquia não adota.

## Decisões

| Assunto | Decisão |
|---|---|
| Entrada da página | Por **necessidade da família**, com o agrupamento tradicional logo abaixo |
| Conteúdo estável | MDX no repositório, validado por esquema |
| Conteúdo que muda | **Avisos do sacramento**, reaproveitando `Post` (sem tela de cadastro nova) |
| Revisão | Todo texto exige revisão do padre (`reviewedBy`, `reviewedAt`); sem isso o **build de produção falha** |
| Inscrições | Sem formulário que guarde dados. O contato é a secretaria (telefone, WhatsApp, presencial) |
| Tom | Acolhedor, direto, sem jargão: "Para batizar seu filho, procure a secretaria com estes documentos" |

## Estrutura de informação

### Índice `/sacramentos`

1. **Atalhos por necessidade** (cartões grandes):
   - Quero batizar meu filho · Quero me batizar
   - Meu filho vai fazer a Primeira Eucaristia
   - Quero fazer a Crisma
   - Quero me confessar
   - Alguém da família está doente
   - Quero me casar na Igreja
   - Perdi alguém da família (exéquias e missa de sétimo dia)
   - Sinto um chamado (Ordem e vocação)
2. **Os sacramentos em grupos**, como organiza a tradição da Igreja:
   - **Iniciação cristã:** Batismo, Eucaristia, Crisma
   - **Cura:** Reconciliação (Confissão), Unção dos Enfermos
   - **Serviço da comunhão e da missão:** Matrimônio, Ordem
   - Exéquias, em separado, por não ser sacramento
3. **Aviso importante do índice:** "Cada situação tem detalhes. Confirme na secretaria antes de reunir os documentos."
4. **Avisos ativos** (turmas abertas, prazos), vindos do banco, em destaque no topo.

### Página de cada sacramento (modelo fixo)

| Seção | Conteúdo |
|---|---|
| Em poucas palavras | Uma frase sobre o que é e uma frase sobre quem pode receber |
| Como se preparar | **Passos numerados** (a numeração aqui é informação: é uma sequência) |
| Documentos | Lista de verificação |
| Onde e quando | Locais, dias, horários, turmas (dados do banco quando houver) |
| Quem procurar | Cartão com a secretaria (horário, telefone, WhatsApp) e, quando houver, a pastoral responsável |
| Perguntas frequentes | De 3 a 5, só as que a secretaria realmente recebe |
| Para saber mais | Link oficial (Catecismo, CNBB) a definir |
| Rodapé da página | "Informações atualizadas em [data]. Revisadas pelo pároco." |

### Estado de cada página

`draft` (visível só em desenvolvimento) ou `reviewed` (liberado). O build de produção **falha** se alguma das nove páginas estiver `draft`.

## Esquema do conteúdo (MDX + Zod)

```yaml
---
slug: batismo
title: Batismo
group: iniciacao | cura | servico | exequias
need: "Quero batizar meu filho"
summary: "Frase curta sobre o sacramento."
who: "Frase curta sobre quem pode receber."
steps:
  - title: "Procurar a secretaria"
    text: "..."
documents:
  - "..."
whenWhere:
  text: "..."
contact:
  usesSecretary: true
  pastoralSlug: catequese   # opcional
faq:
  - q: "..."
    a: "..."
learnMore:
  - label: "Catecismo da Igreja Católica"
    url: "https://..."      # definir
status: draft | reviewed
reviewedBy: "Pe. ..."
reviewedAt: "AAAA-MM-DD"
---
```

Regras do esquema: `steps` ≥ 1; `documents` pode ser vazio (a página diz "Consulte a secretaria"); `faq` até 6; `reviewedBy` e `reviewedAt` obrigatórios quando `status: reviewed`; nenhum `TODO(conteudo)` em página `reviewed`.

## Avisos do sacramento (conteúdo que muda)

Reaproveitar `Post`, sem criar CRUD novo:

- Novos campos opcionais em `Post`: `sacramentSlug` (um dos nove slugs) e `expiresAt` (`YYYY-MM-DD`).
- A página do sacramento mostra os `Post` **publicados**, daquele `sacramentSlug`, **não expirados**, mais recentes primeiro (limite de 3).
- Exemplo: "Inscrições abertas para a catequese de Crisma até 20/02".
- Quem publica: secretaria, admin, liturgia, Pascom e coordenador da pastoral correspondente (regra atual de `Post`).
- No painel, o formulário de notícia ganha o campo "Ligar a um sacramento (opcional)" e "Mostrar até" (data).
- Testes: aviso expirado some; aviso de outro sacramento não aparece; aviso despublicado não aparece.

## Tarefas (E13)

| ID | Tarefa | Aceite | Dep. |
|---|---|---|---|
| E13-1 | Esquema Zod do MDX, carregador e `status`/revisão. Teste que lista páginas `draft` e falha o build de produção | Página sem campo obrigatório falha o CI | R1 |
| E13-2 | Componentes: cartão de necessidade, lista de passos, lista de documentos, cartão da secretaria, FAQ acessível (acordeão com teclado), rodapé com data e revisão | axe sem violações; leitura em 360 px | E13-1 |
| E13-3 | Novo índice (atalhos por necessidade + grupos) | UC07 atualizado; cada atalho leva à página correta | E13-2 |
| E13-4 | Nove páginas migradas para o modelo, **com o conteúdo das respostas** do questionário; onde faltar, `draft` | Páginas completas liberadas só com `reviewed` | E13-2 |
| E13-5 | `Post.sacramentSlug` e `Post.expiresAt`, campo no editor, bloco de avisos nas páginas | Testes de avisos ativos, expirados e de outro sacramento | E13-1 |
| E13-6 | Dados estruturados `FAQPage` somente quando houver FAQ revisada; links para `/horarios` (confissão) e `/contato` | JSON-LD válido; horário de confissão vem do banco | E13-4 |
| E13-7 | Guia da secretaria: "como publicar um aviso de inscrição" | Guia de uma página testado por quem não programa | E13-5 |

### Revisão do épico E13

- [ ] Nove páginas no modelo fixo, em `reviewed`, com revisão do padre.
- [ ] Nenhuma exigência canônica ou diocesana escrita sem confirmação da secretaria ou do padre.
- [ ] Nenhum formulário coleta dado pessoal.
- [ ] Horário de confissão vem do banco, sem duplicar a informação.
- [ ] Avisos expiram sozinhos.
- [ ] Leitura em 360 px, teclado e leitor de tela verificados.
- [ ] Texto sem jargão: lido por alguém de fora da equipe.

---

# Apêndice A · Questionário de conteúdo (para a secretaria e o padre)

> Responda em texto simples, do jeito que você explicaria a uma família no balcão. **Se algo varia, descreva a regra.** Se não existe, escreva "não se aplica". O que ficar em branco aparece no site como "consulte a secretaria".

## A. Perguntas comuns a todos os sacramentos

1. Em uma frase: o que é este sacramento, em linguagem simples?
2. Quem pode receber? (idade mínima, condições)
3. Como a família começa o processo? (onde ir, o que levar, com quem falar)
4. Há curso ou catequese de preparação? Qual a duração, o dia, o horário e o local?
5. Quais documentos são pedidos? (lista completa)
6. Há alguma taxa ou contribuição? Se sim, qual **texto** o padre aprova para o site?
7. Com quanta antecedência é preciso procurar a paróquia?
8. Quando e onde é celebrado? (dias, horários, igreja ou comunidade)
9. Quem atende? (secretaria, pastoral responsável, nome e contato **que podem ser públicos**)
10. Quais são as 3 a 5 perguntas que mais chegam à secretaria, e as respostas?
11. Há alguma situação especial que costuma gerar dúvida? (veja as específicas abaixo)

## B. Perguntas específicas

### Batismo
- Batismo de criança e de adulto seguem caminhos diferentes? Explique cada um.
- Quais os requisitos para padrinhos e madrinhas?
- Há curso para pais e padrinhos? Datas ou frequência.
- É possível batizar nas comunidades ou só na Matriz?
- Pessoas de outra paróquia ou cidade precisam de alguma autorização?

### Eucaristia (Primeira Eucaristia)
- Com quantos anos a criança começa a catequese? Quantos anos dura?
- Como é a inscrição, e em que época do ano?
- Quais documentos? É preciso ser batizada?
- Há caminho para adolescentes e adultos que ainda não receberam?

### Crisma
- Qual a idade mínima? Há caminho para adultos?
- Quanto tempo dura a preparação, e quando começam as turmas?
- Quais os requisitos para o padrinho ou madrinha?
- Quais documentos? Em que época do ano acontece a celebração, e quem preside?

### Confissão (Reconciliação)
- Há preparação para a primeira confissão? (os horários de confissão já estão cadastrados e **vêm do banco**)
- Há orientação para quem está se confessando depois de muito tempo?

### Unção dos Enfermos
- Como a família pede a unção em casa, no hospital ou no asilo? Quem contatar, e em quais horários?
- Existe telefone para **urgência**? Se sim, ele pode ser público?
- Há celebração comunitária da unção? Quando?

### Matrimônio
- Com quanta antecedência procurar a paróquia?
- Quais documentos e etapas (processo matrimonial)?
- Há curso para noivos? Datas e duração.
- Casamento de quem mora em outra cidade, ou com pessoa não católica, ou casamento religioso com efeito civil: o que muda?
- Onde e quando as celebrações são possíveis?

### Ordem e vocação
- Quem acompanha quem sente o chamado (o SAV, o padre, outra pessoa)? Contato público?
- Quais encontros vocacionais existem, e em que datas?
- Como a pessoa pode conhecer o seminário da diocese?

### Exéquias e missa de sétimo dia
- Como a família solicita a missa de exéquias ou de sétimo dia? Quem contatar e quando?
- Há contato para casos urgentes fora do horário da secretaria?
- Quais orientações a paróquia dá sobre velório, cemitério e cremação? (texto aprovado pelo padre)
- Como funciona o pedido de **intenção de missa**?

## C. Para o padre

- Revisar e aprovar cada página antes de `reviewed`.
- Aprovar o texto do rodapé: "Informações revisadas pelo pároco".
- Indicar o link oficial para "Para saber mais" (Catecismo, CNBB ou outro).
- Dizer se há sacramento em que a paróquia **não** recebe pedidos diretamente (por exemplo, encaminha à diocese).
