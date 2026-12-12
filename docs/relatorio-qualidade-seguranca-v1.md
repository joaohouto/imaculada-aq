# Relatório de Qualidade, Segurança e Entrega — v1 (Épico 10)

**Projeto:** Site e Painel da Paróquia Nossa Senhora da Imaculada Conceição (Aquidauana-MS · Diocese de Jardim)  
**Data da auditoria:** 12/12/2026  
**Escopo:** Verificação final de acessibilidade (E10-1), desempenho (E10-2), segurança (E10-3), backup e restauração (E10-4), prontidão de produção (E10-5) e passagem de bastão (E10-6).

---

## 1. Acessibilidade (E10-1)

- **Auditoria automatizada (`@axe-core/playwright`):** **0 violações sérias ou críticas** em todas as rotas públicas (Home, Horários, Transmissão, Agenda, Notícias, Fotos, Links, A Matriz, História, Párocos, Comunidades, Pastorais, todos os 8 Sacramentos, ABIMC, Contato, Privacidade, Login do Painel e página 404 customizada) e em todas as **14 rotas protegidas do painel**, tanto em desktop (1280 px) quanto em celular (390 px).
- **Correções realizadas durante a auditoria:**
  - Remoção de `aria-label` redundante no crédito do rodapé (`src/ui/site-footer.tsx`) que violava WCAG 2.5.3 (`label-content-name-mismatch`).
- **Fluxos por teclado verificados (`tests/e2e/a11y-all-routes.spec.ts`):**
  - Link "Pular para o conteúdo" recebe foco no primeiro `Tab` e navega para `#conteudo-principal`.
  - Navegação por teclado entre índice de sacramentos e páginas individuais.
  - Filtros de camadas em `/agenda` alternam `aria-pressed` via `Enter`.
- **Contraste e tokens:** validados por teste unitário (`tests/unit/tokens-contrast.test.ts`), mantendo contraste ≥ AA em todos os pares de cor.

---

## 2. Desempenho e Lighthouse CI (E10-2)

Otimizações aplicadas na etapa E10-2:
1. Hero da Home (`src/app/page.tsx`) migrado para `next/image` com `fill`, `priority`, `sizes="100vw"` e `quality={75}` (redução de ~227 KiB em dispositivos móveis).
2. Substituição do `icon.svg` (191 KB) por `public/icon-mark.png` servido via `next/image` (~4 KB WebP) no cabeçalho, rodapé e `/links`.
3. Remoção do `preload` global da fonte cursiva `Thesignature.ttf` (`src/app/layout.tsx`), mantendo `display: "swap"`.
4. Movimentação do `<Toaster />` (Sonner) do layout raiz para `src/app/painel/layout.tsx`, eliminando JS desnecessário nas páginas públicas.

### Métricas medidas no build de produção (Lighthouse mobile)

| Rota | Performance | Accessibility | Best Practices | SEO | CLS | Peso total |
|---|---:|---:|---:|---:|---:|---:|
| `/` | 89 | 100 | 100 | 100 | 0 | 402 KB |
| `/horarios` | 96 | 100 | 100 | 100 | 0 | 286 KB |
| `/agenda` | 97 | 100 | 100 | 100 | 0 | 357 KB |
| `/noticias` | 96 | 100 | 100 | 100 | 0 | 298 KB |

- **Automação contínua:** `lighthouserc.json` + `scripts/lhci-webserver.mjs` integrados ao job `lighthouse` em `.github/workflows/ci.yml` (executado a cada push na `main`).

---

## 3. Revisão de Segurança (E10-3)

| Item | Status | Evidência / Controle |
|---|---|---|
| Cabeçalhos HTTP e CSP | OK | `next.config.ts` define `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options` (`SAMEORIGIN` público / `DENY` no painel) e `Content-Security-Policy` restritiva (`object-src 'none'`, `base-uri 'self'`, `frame-ancestors`, `img-src`, `frame-src`, `form-action`). |
| Autorização no servidor (RBAC + IDOR) | OK | Toda Server Action e Route Handler protegido chama `can(user, action, resource)`. Testes unitários (`permissions-can.test.ts`), integração e E2E (`posts.spec.ts`) validam bloqueio 403 em acesso direto por URL (IDOR). |
| Sanitização HTML (XSS) | OK | Todo corpo de notícia passa por `sanitize-html` com lista branca de tags/atributos na gravação (`src/server/sanitize/sanitize-html.ts` + suíte `sanitize-html.test.ts`). |
| Proteção contra SSRF | OK | Links de álbuns (Google Drive etc.) são validados apenas por domínio (`src/domain/drive-url/validate-album-url.ts`); o servidor nunca faz requisição HTTP a URLs informadas por usuários. |
| Validação de fronteiras (Zod) | OK | Entradas de formulários, parâmetros, variáveis de ambiente (`src/lib/env.ts`) e RSS do YouTube validados com Zod. `E2E_FAKE_AUTH=true` impede inicialização em produção. |
| Segredos e variáveis | OK | Nenhum segredo versionado; `.env.example` documenta todas as chaves. |
| Auditoria de dependências | OK | `pnpm audit --audit-level=high` executado em 12/12/2026: **0 vulnerabilidades conhecidas**. |
| Indexação do painel | OK | `src/app/robots.ts` bloqueia `/painel/`, `/api/` e `/dev/`; `src/app/painel/layout.tsx` declara `robots: { index: false, follow: false }` (verificado em E2E). |
| LGPD e privacidade | OK | Sem coleta de dados de menores, beneficiários da ABIMC ou inscritos em sacramentos; `AuditLog` não armazena IP; política publicada em `/privacidade`. |

---

## 4. Backup e Restauração (E10-4)

- **Mecanismo:** exportação EJSON lossless + compressão gzip + criptografia **AES-256-GCM** com derivação `scrypt` (`src/server/repositories/backup-snapshot.ts`).
- **Comandos:**
  - `pnpm backup` (`scripts/backup-db.ts`): gera arquivo `.enc` em `backups/`.
  - `pnpm restore <arquivo.enc> --confirm-restore` (`scripts/restore-db.ts`): exige flag explícita de confirmação, descriptografa e restaura preservando `ObjectId` e `Date`.
- **Agendamento:** `.github/workflows/backup.yml` roda semanalmente (domingos, 06:00 UTC) usando usuário somente leitura (`MONGODB_BACKUP_URI`) e retém artifacts criptografados por 60 dias (≥ 8 cópias semanais).
- **Teste de restauração executado:** `tests/integration/backup-restore.test.ts` validou em 12/12/2026 o ciclo completo **backup criptografado → rejeição de chave inválida → limpeza total do banco → restauração → conferência de contagens e tipos BSON**.

---

## 5. Passagem de Bastão e Prontidão para Go-Live (E10-5 / E10-6)

### Guias operacionais entregues
- [Guia para coordenadores — Notícias e Fotos](guia-coordenadores-noticias.md)
- [Guia para a secretaria — Horários, Exceções e Faixas de Aviso](guia-secretaria-horarios.md)
- [Guia para a secretaria — Avisos Sazonais de Sacramentos](guia-secretaria-avisos-sacramentos.md)
- [Guia da equipe de Liturgia — Calendário Litúrgico](guia-liturgia-calendario.md)
- [Deploy, monitoramento, runbook e contas](07-deploy-e-operacao.md)

### Pendências institucionais (fora do código) antes de virar a chave em produção
1. **Conteúdo e revisão pastoral:** rodar `pnpm check:gate` após revisar os `TODO(conteudo)` e passar os 8 guias em `src/content/sacramentos/*.mdx` (`status: reviewed`) e as datas locais em `src/content/liturgy/local.json` (`status: confirmed`).
2. **Contas institucionais:** registrar domínio `.org.br` no CNPJ da paróquia, configurar Google OAuth em modo de produção, criar usuário somente leitura no Atlas (`MONGODB_BACKUP_URI`), cadastrar `BACKUP_ENCRYPTION_KEY` (guardada por 2 pessoas) e cadastrar o segundo administrador no painel.
3. **Monitoramento externo:** apontar monitor gratuito de disponibilidade para `/api/health` a cada 5 min e configurar alertas de uso (70%) no Atlas e no Cloudinary.
