# 04 · Arquitetura

## Stack

| Camada | Escolha | Observação |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript `strict` | Versão estável vigente; ler a documentação da versão instalada (cache, `proxy`/`middleware`, Server Actions) |
| Estilo | Tailwind CSS + shadcn/ui + Phosphor Icons + tokens CSS (`docs/01`) | Primitivas acessíveis via CLI do shadcn mapeadas aos tokens da paróquia (ADR-0009) |
| Banco | MongoDB Atlas (cluster gratuito) | ADR-0002 |
| ODM e validação | Mongoose + Zod | `Prisma` descartado (ADR-0002) |
| Autenticação | Google, só e-mails cadastrados | ADR-0004 (biblioteca a validar) |
| Editor de notícias | Tiptap | Saída HTML sanitizada na gravação |
| Imagens do site | Cloudinary | Só capas, fotos institucionais e imagens de notícia (ADR-0005) |
| Fotos de celebração | Ficam no Drive | Só o link é guardado |
| Vídeo | YouTube (embed + RSS) | ADR-0007 |
| Hospedagem | Vercel | ADR-0006, com ressalva de uso não comercial |
| Testes | Vitest, Playwright, axe | `docs/05` |
| Conteúdo estático | MDX no repositório | ADR-0003 |

## Estrutura de pastas

```
.
├─ AGENTS.md
├─ docs/
├─ src/
│  ├─ app/                    # rotas (Next App Router)
│  │  ├─ (public)/            # site público
│  │  ├─ painel/              # área restrita
│  │  └─ api/                 # route handlers (auth, revalidação, health)
│  ├─ domain/                 # PURO: sem I/O, sem Next, sem Mongoose
│  │  ├─ enums.ts
│  │  ├─ schedule/            # resolveSchedule
│  │  ├─ livestream/          # livestreamState, nextBroadcast
│  │  ├─ permissions/         # can()
│  │  ├─ slug/
│  │  ├─ drive-url/           # validação de link de álbum
│  │  └─ time/                # fuso, helpers de data civil
│  ├─ server/
│  │  ├─ db/                  # conexão (singleton) e models
│  │  ├─ repositories/        # ÚNICO lugar que importa models
│  │  ├─ services/            # casos de uso (orquestram repo + domain + audit)
│  │  ├─ auth/
│  │  ├─ audit/
│  │  └─ integrations/        # youtube/, cloudinary/
│  ├─ ui/                     # componentes, tokens.css, tokens.ts
│  ├─ content/                # MDX (história, sacramentos, ABINC, visita, privacidade)
│  └─ lib/                    # env (Zod), erros, utilitários
├─ tests/
│  ├─ unit/  ├─ integration/  └─ e2e/
├─ scripts/                   # seed, backup, utilitários
└─ .github/workflows/
```

### Regras de dependência

- `domain` **não importa** de `server`, `ui` nem `app`.
- Só `server/repositories` importa `server/db/models`.
- `app` (páginas e actions) chama `services`, nunca repositórios direto quando houver regra de negócio.
- `ui` não conhece o banco; recebe DTOs por props.
- Imports proibidos são verificados no ESLint (`no-restricted-imports` ou `eslint-plugin-boundaries`).

### Camadas e responsabilidades

1. **Server Action / Route Handler:** valida entrada (Zod), autentica, chama o serviço, trata erro, revalida cache.
2. **Service:** checa `can()`, aplica regras, chama repositório e `domain`, grava `AuditLog`.
3. **Repository:** consultas e escrita no Mongoose, converte para DTO.
4. **Domain:** regras puras testadas exaustivamente.

## Renderização e cache

Conteúdo muda pouco e o tráfego é de leitura; priorizar páginas estáticas com revalidação sob demanda.

| Página | Estratégia | Revalida quando |
|---|---|---|
| Home | Estática com revalidação curta (ex.: 60 s) + componentes de "agora" (transmissão) tolerantes a pequenas defasagens | Alteração de horário, banner, post, evento, override de transmissão |
| `/horarios`, `/comunidades`, `/pastorais` | Estática + revalidação sob demanda | Alteração do recurso |
| `/noticias/[slug]` | Estática + sob demanda | Publicar, editar, despublicar |
| `/fotos` | Estática com revalidação sob demanda; filtros via parâmetros de URL | Álbum criado ou alterado |
| `/transmissao` | Revalidação curta + lista de gravações em cache | Override, janela de tempo |
| MDX | Estática no build | Novo deploy |
| `/painel/**` | Dinâmica, sem cache, `noindex` | — |

Usar as APIs de revalidação por tag ou caminho da versão instalada do Next. Cada serviço de escrita declara quais tags invalida (testar com teste de integração).

O cálculo de "hoje" e de janela de transmissão usa a hora do servidor **convertida ao fuso fixo**. Nunca usar o fuso do servidor.

## Autenticação e autorização

Requisitos (a biblioteca é decidida no ADR-0004):

- Login Google; criar sessão só para e-mail existente em `User` (`invited` ou `active`) com e-mail verificado.
- No primeiro login, gravar `googleSub`; depois casar por `googleSub`.
- `ADMIN_EMAILS` (variável de ambiente) cria o primeiro admin.
- Sessão checa `status` do usuário a cada requisição protegida (desativar tem efeito imediato).
- **Autorização em todo ponto de entrada protegido**, via `can()`. O `proxy`/`middleware` serve só para redirecionar não logados; não é a barreira de segurança.
- Cookies `httpOnly`, `secure`, `sameSite=lax`. Sessão com expiração razoável (ex.: 8 h de inatividade, 30 dias no máximo).

## Validação

- Schemas Zod por entidade em `src/server/schemas/` (ou ao lado do serviço), compartilhando enums com o domínio.
- Variáveis de ambiente validadas na inicialização (`src/lib/env.ts`); o app não sobe com variável faltando.
- Respostas de serviços externos (RSS do YouTube) validadas e tratadas como **não confiáveis**.

## Erros e logs

- Erros de domínio tipados (`ForbiddenError`, `NotFoundError`, `ValidationError`, `ConflictError`) com mensagem em pt-BR segura para o usuário.
- Erros inesperados: log estruturado no servidor (sem dado pessoal) e mensagem genérica ao usuário.
- Monitoramento (Sentry ou equivalente gratuito) configurado na etapa E10.

## Segurança

- **Cabeçalhos:** CSP restritiva (permitindo apenas as origens necessárias: o próprio site, Cloudinary, YouTube-nocookie, Google para login), `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'` no painel.
- **XSS:** sanitização na gravação (lista de tags e atributos permitidos; links só `http/https/mailto/tel`; `rel="noopener noreferrer"`). Nunca renderizar HTML não sanitizado.
- **SSRF:** servidor não busca URLs informadas por usuários. A única busca externa é o RSS do canal configurado.
- **IDOR:** todo acesso por `id` valida `can()` contra o recurso carregado (incluindo `pastoralId`).
- **Upload:** assinatura gerada no servidor para o Cloudinary, limitando tipos (JPEG, PNG, WebP), tamanho (ex.: 5 MB) e pasta; redimensionar antes do envio quando possível.
- **Segredos:** só em variáveis de ambiente do provedor. Nunca no repositório. `.env.example` sem valores reais.
- **Dependências:** `pnpm audit` no CI; Dependabot ou Renovate; versões fixas.
- **Atlas:** usuário de banco com privilégio mínimo; senha longa; acesso de rede conforme `docs/07`.

## LGPD e privacidade

- Dados pessoais armazenados: nome e e-mail de usuários do painel; contato público de coordenadores apenas com `contactConsent`.
- Não armazenar: dados de menores, de beneficiários da ABINC ou de inscrições em sacramentos.
- `AuditLog` sem IP.
- Política de privacidade e de uso de imagem em `/privacidade`. Álbuns com `containsMinors` exibem aviso.
- YouTube: player carregado só após clique, via domínio de privacidade aprimorada. Sem cookies de rastreamento do próprio site. Se houver analytics, usar solução sem cookies e registrá-la em ADR.

## Integrações

### YouTube (ADR-0007)

- **Ao vivo:** `iframe` com o endereço de incorporação baseado no ID do canal, só após clique no player de fachada.
- **Gravações:** feed RSS do canal, buscado no servidor, validado (Zod), com cache de alguns minutos e **degradação segura** (lista vazia, nunca erro de página).
- **Janela de transmissão:** `livestreamState` + `LivestreamOverride`. Sem chamada à YouTube Data API no MVP.

### Cloudinary (ADR-0005)

- Abstração `ImageStorage` (`upload`, `url(publicId, preset)`, `delete`) para poder trocar de provedor.
- Poucos presets nomeados (ex.: `card`, `cover`, `hero`, `og`), cada um com tamanho fixo, para limitar transformações e custo.
- Página de painel exibe uso do plano (a partir da API de uso) para a Pascom acompanhar.

### Google Drive e afins

Só guardamos a URL. A permissão de compartilhamento é responsabilidade de quem cadastra. O painel mostra uma lembrança: "Confira se a pasta está compartilhada com 'qualquer pessoa com o link'".

## SEO

Metadados por página, `sitemap.xml`, `robots.txt` (bloqueando `/painel`), JSON-LD (`CatholicChurch`, `Event`, `Article`, `BreadcrumbList`), imagens OG, URLs canônicas.

## Desempenho (orçamentos)

- LCP ≤ 2,5 s e CLS ≤ 0,1 no celular, em conexão 4G simulada, nas páginas Home, Horários, Agenda e Notícia.
- JavaScript inicial da home enxuto: componentes de servidor por padrão; client components só onde há interação (player, filtros, editor).
- Imagens com `next/image`, dimensões definidas, `priority` só no hero.
- Fontes via `next/font`, com `display: swap` e subconjunto latino.

## Acessibilidade e i18n

- `lang="pt-BR"`. Sem internacionalização no MVP.
- Regras de `docs/01` e testes automatizados (axe) em `docs/05`.

## Observabilidade

- Endpoint `/api/health` (verifica conexão com o banco, sem expor detalhes).
- Alertas de uso no Atlas e no Cloudinary (ver `docs/07`).

## Interface, mídia e decisões da Rodada B

- **Stack de UI (ADR-0011):** shadcn/ui (`@base-ui/react`), Phosphor Icons (`@phosphor-icons/react`) e Sonner (`duration={6000}`, botão de fechar e `aria-live`). Formulários de criação e edição no painel utilizam `Dialog` acessível.
- **Mídia e otimização (ADR-0012):** imagens são registradas como `MediaAsset`, otimizadas para WebP no navegador como conveniência e validadas obrigatoriamente no servidor (MIME permitido e tamanho máximo de 5 MB). `OptimizedImage` aplica lazy loading e blur LQIP via Cloudinary.
- **Avatar Google (ADR-0013):** `User.avatarUrl` é exibido no painel com origem `https://lh3.googleusercontent.com` liberada na CSP e fallback automático para iniciais.
- **Portão de produção (`scripts/check-production-gate.ts`):** impede publicação em produção enquanto houver `TODO(conteudo)` ou `<ContentPending />` em rotas públicas.

## Regras para Hero com vídeo em loop (Fase 2 — R1-20)

Antes de qualquer implementação futura de vídeo no hero da página inicial, aplicam-se obrigatoriamente:

1. **Estado inicial sempre em imagem estática:** a foto aérea (`/foto-area.webp`) é renderizada imediatamente como `poster`/camada base, preservando o orçamento de LCP.
2. **`prefers-reduced-motion`:** quando o visitante prefere movimento reduzido, o vídeo **não é carregado nem reproduzido** (exibe-se apenas a foto estática).
3. **Economia de dados e conexão lenta:** não carregar vídeo quando `navigator.connection?.saveData === true` ou `effectiveType` for `slow-2g`, `2g` ou `3g`.
4. **Controles obrigatórios:** vídeo sempre mudo (`muted`), `playsInline`, sem áudio, e com **botão visível e acessível de pausar/retomar** a reprodução.
5. **Orçamento de peso:** arquivo otimizado (WebM/MP4 curto e comprimido) carregado de forma adiada após a hidratação, sem bloquear a thread principal.
