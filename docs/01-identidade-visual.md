# 01 · Identidade visual

> **Status:** direção aprovada, valores **provisórios**. Cores foram estimadas a partir de capturas do Instagram; fontes serão escolhidas durante a implementação; o logo ainda não foi localizado. Tudo o que depende disso está marcado com `TODO(design)` e centralizado em tokens, para trocar sem refatorar.

## Conceito

Luz e céu azul sobre pedra clara. A fachada branca de duas torres, o azul mariano, o dourado dos detalhes e o arco ogival do emblema da paróquia. Tom acolhedor, sem solenidade pesada.

Duas referências visuais convivem no Instagram:

1. **Cartazes sóbrios** (ex.: cartaz "Imaculada Conceição"): papel marfim com textura, bloco azul fosco atrás da imagem, título serifado em azul-petróleo, texto vertical lateral. **É a base do site.**
2. **Cards de novena**: azul céu saturado com degradê. Usar com moderação, só em áreas de destaque (hero, banner de evento).

O elemento memorável do site é o **arco**: molduras em forma de arco ogival nas fotos de destaque e nos cards principais, inspiradas no emblema do rodapé dos cartazes. Todo o resto fica quieto e disciplinado.

## Tokens de cor

Definir como variáveis CSS em `:root` (arquivo único `src/ui/tokens.css`) e espelhar em `src/ui/tokens.ts` para os testes.

| Token | Hex (provisório) | Uso |
|---|---|---|
| `--color-azul-profundo` | `#0A2A66` | Títulos, rodapé, fundos escuros |
| `--color-azul-mariano` | `#1F5FBF` | Cor principal: botões, links |
| `--color-celeste` | `#4FA8E8` | Degradês e ilustrações. **Nunca texto** |
| `--color-marfim` | `#FAF7F0` | Fundo base |
| `--color-pedra` | `#EFE9DC` | Fundo de superfícies alternativas (a validar no teste) |
| `--color-tinta` | `#2A2A33` | Texto corrido |
| `--color-tinta-suave` | `#4A5568` | Texto secundário |
| `--color-dourado` | `#B8923A` | Filetes, selos, detalhes. **Só decorativo** |
| `--color-ouro-texto` | `#8A6A16` | Texto dourado sobre marfim |
| `--color-ouro-claro` | `#E3C16F` | Texto dourado sobre azul-profundo |
| `--color-rosa-petala` | `#E8A0B8` | Campanhas marianas pontuais. **Só decorativo** |
| `--color-alerta` | `TODO(design)` | Aviso importante (banner de alerta); definir e testar |

### Contraste medido (WCAG, texto normal exige 4,5:1)

| Texto sobre fundo | Razão | Situação |
|---|---|---|
| azul-profundo em marfim | 12,78 | ✔ |
| azul-mariano em marfim | 5,69 | ✔ (links e botões) |
| branco em azul-mariano | 6,09 | ✔ (botão primário) |
| branco em azul-profundo | 13,67 | ✔ |
| tinta em marfim | 13,28 | ✔ |
| tinta-suave em marfim | 7,03 | ✔ |
| ouro-texto em marfim | 4,73 | ✔ (limite; só 18px ou mais) |
| ouro-claro em azul-profundo | 7,89 | ✔ |
| dourado em marfim | 2,72 | ✘ proibido como texto |
| celeste em marfim | 2,42 | ✘ proibido como texto |
| rosa-pétala em marfim | 1,93 | ✘ proibido como texto |

Regra: dourado, celeste e rosa **não carregam informação**. Se algo precisa ser lido, usa um token da primeira metade da tabela.

### Cores litúrgicas (fase 2, não implementar agora)

Verde (Tempo Comum), roxo (Advento e Quaresma), rosa (Gaudete e Laetare), vermelho (mártires, Pentecostes, Ramos), branco com dourado (Natal e Páscoa). O tema litúrgico mudará **apenas o acento** (faixa no topo, selo do dia). Fundo e texto não mudam, para nunca quebrar o contraste.

## Tipografia

Três papéis. Cada um é um token (`--font-title`, `--font-body`, `--font-accent`); trocar a fonte é mudar uma linha. Servir com `next/font` (arquivos próprios, sem requisição ao Google em tempo de execução).

| Papel | Descrição | Candidatas (Google Fonts) |
|---|---|---|
| **Título** | Serifada elegante, com cara de inscrição; caixa alta permitida **só em títulos de página e do hero** | Cinzel, Marcellus, Cormorant SC |
| **Corpo** | Sans arredondada, muito legível em tela pequena | Nunito, Quicksand, Varela Round |
| **Destaque** | Cursiva marcante, para palavras isoladas (estilo do cartaz "Camisa Oficial") | Lobster Two, Kaushan Script, Playball |

`TODO(design)`: confirmar com o João Ribeiro quais fontes usa nos cartazes. O "Camisa Oficial" parece lettering desenhado sob medida; escolher a candidata mais próxima.

**Teste de aceitação de qualquer fonte:** renderizar `Conceição, Ação, Pão, Às 19h30, Exéquias, ÁÉÍÓÚ ÃÕ Ç` em todos os pesos usados. Cedilha, til e acentos não podem colidir com a linha de cima ou de baixo, nem sumir em tamanhos pequenos.

### Escala

- Corpo: **18 px** (1,125 rem), entrelinha 1,6, medida máxima de 68 caracteres por linha.
- Escala modular de razão 1,25, com `clamp()` para títulos fluidos: `xs 0,875 · sm 1 · base 1,125 · lg 1,375 · xl 1,75 · 2xl 2,25 · 3xl 3 rem`.
- A cursiva só aparece em **palavras ou frases curtas** (rótulos e destaques), nunca em parágrafos.
- Evitar: caixa alta em rótulos pequenos, rótulos acima de todo título, um único termo colorido no meio de um título. Estruturas visuais (linhas, bordas, numeração) só quando carregam informação (ex.: numeração em linha do tempo).

## Forma e layout

- **Arco ogival** como moldura de imagem em destaque e no card principal de cada seção. Implementar como componente `ArchFrame` (CSS `clip-path` ou `border-radius` assimétrico), com versão para `<picture>`.
- **Raio por função, não um só para tudo:** arco (destaque), 16 px (cards de conteúdo), 8 px (campos e botões secundários), pílula (botão primário e etiquetas).
- Fundo marfim, superfícies alternadas em pedra. Degradê azul só em hero e banners.
- Sombras discretas e variáveis por elevação. Sem sombra idêntica em todos os cartões.
- Alinhamento à esquerda no texto corrido; títulos de página podem ser centralizados no hero.
- Grade de 12 colunas no desktop, coluna única no celular, espaçamento em múltiplos de 4 px.

## Componentes base

`Button` (primário, secundário, link) · `ArchFrame` · `EventCard` · `PostCard` · `ScheduleList` (horários do dia) · `AlbumCard` · `CommunityCard` · `Banner` · `LivestreamPlayer` · `Breadcrumbs` · `PageHeader` · `EmptyState` · formulários do painel (campo, select, data, editor).

Cada tipo de card tem **estrutura própria** (não repetir o mesmo cartão para tudo): evento destaca a data; notícia destaca a capa; horário destaca a hora; álbum destaca a capa e o ano.

Todo componente tem estados: normal, hover, foco, desabilitado, carregando, vazio e erro.

## Fotografia

- Preferir fachada ao entardecer, vitrais, altar (após a reforma de 2026: cruz ao centro) e celebrações com luz natural.
- Formato horizontal para destaque. Crop em arco quando em `ArchFrame`.
- **Pessoas e crianças só com autorização.** Nunca identificar menores por nome em legenda.
- Texto sobre imagem apenas com camada escura de contraste verificado. Informação essencial **nunca** vai só na imagem.
- `alt` obrigatório em toda imagem de conteúdo; decorativas usam `alt=""`.

## Tom de voz

Acolhedor e direto. "Venha rezar conosco", não "convidamos os fiéis a participar".

- Horário: `19h30`. Dia: "domingo, 29 de novembro". Sem siglas sem explicação (escrever "Pastoral da Comunicação (Pascom)" na primeira vez).
- Botões dizem o que acontece: "Publicar notícia", "Salvar horário". A mesma ação mantém o mesmo nome em todo o fluxo (botão "Publicar" gera aviso "Publicado").
- Erros dizem o que houve e como resolver, sem pedir desculpa vaga.
- Estados vazios convidam à ação: "Ainda não há eventos marcados para 2027. A data costuma ser divulgada em ...", em vez de "Nenhum resultado".

## Acessibilidade (requisitos testáveis)

- Contraste AA em todos os pares usados, validado por **teste automatizado** sobre `tokens.ts` (falha o build se um token mudar e quebrar).
- Foco visível em 100% dos elementos interativos (anel de 3 px em azul-mariano; em fundo escuro, ouro-claro).
- Alvos de toque de pelo menos 44 × 44 px.
- Navegação completa por teclado; link "pular para o conteúdo".
- `prefers-reduced-motion` respeitado. Sem animação automática; movimento só em resposta a ação da pessoa, ou um único momento de entrada na home.
- Landmarks e hierarquia de títulos corretas (um `h1` por página).
- Player de vídeo: carregar sob clique (fachada com imagem) e com texto alternativo do botão.

## Logo e marca

`TODO(design)`: localizar logo em vetor (SVG) do brasão e do logotipo, versões para fundo claro e escuro, área de respiro. Até lá, usar um placeholder textual com o nome da paróquia e a silhueta das duas torres.

Entregas de marca previstas: favicon e ícones (silhueta das torres), imagem padrão de compartilhamento (OG, 1200×630), créditos da Pascom e do designer no rodapé.

## Exemplo de tokens CSS

```css
:root {
  --color-azul-profundo: #0a2a66;
  --color-azul-mariano: #1f5fbf;
  --color-celeste: #4fa8e8;
  --color-marfim: #faf7f0;
  --color-pedra: #efe9dc;
  --color-tinta: #2a2a33;
  --color-tinta-suave: #4a5568;
  --color-dourado: #b8923a;
  --color-ouro-texto: #8a6a16;
  --color-ouro-claro: #e3c16f;
  --color-rosa-petala: #e8a0b8;

  --font-title: "TODO(design)", Georgia, serif;
  --font-body: "TODO(design)", system-ui, sans-serif;
  --font-accent: "TODO(design)", cursive;

  --radius-card: 16px;
  --radius-field: 8px;
  --radius-pill: 999px;
}
```

## Teste obrigatório

`tests/unit/tokens-contrast.test.ts` lê `tokens.ts`, calcula a razão de contraste dos pares "texto sobre fundo" declarados em uma lista (`TEXT_PAIRS`) e falha se algum ficar abaixo de 4,5:1 (3:1 para texto grande). Pares decorativos ficam em `DECORATIVE_ONLY` e **não podem** aparecer em `TEXT_PAIRS`.
