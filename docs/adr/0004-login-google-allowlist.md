# 0004 · Login só com Google, para e-mails cadastrados

- **Status:** Aceita
- **Data:** 2026-12-10

## Contexto
Os usuários do painel são poucos (coordenadores, secretaria, liturgia, Pascom). A maioria tem conta Google. Convite por e-mail exigiria provedor de envio e domínio verificado, mais uma peça para manter.

## Decisão
Login com Google. Só entra quem já foi cadastrado pelo admin (`User` com status `invited` ou `active`) e tem e-mail verificado. Sem cadastro aberto, sem senha, sem link de convite.

Requisitos (valem para qualquer biblioteca):
1. Negar e-mail desconhecido e usuário desativado; registrar `login_denied`.
2. No primeiro login, gravar `googleSub`; depois casar por `googleSub`, não por e-mail.
3. Primeiro admin criado por `ADMIN_EMAILS`.
4. Checar `status` do usuário a cada requisição protegida (desativar vale na hora).
5. Sessão em cookie `httpOnly`, `secure`, `sameSite=lax`.
6. Provedor simulado para e2e, habilitado só por variável de teste e **recusado em produção**.

## Biblioteca: decisão validada (E1-4)
Avaliamos **Better Auth** (`1.7.30`), **Auth.js v5** (ainda em beta e em modo de manutenção), **Arctic** (`3.7.0`, marcado como deprecated no npm) e implementação enxuta de **OAuth 2.0 + PKCE (S256) com Google usando `crypto`/`fetch` nativos do Node + validação Zod + cookie de sessão assinado (HMAC-SHA256)**.

Escolhemos a **implementação enxuta sobre APIs nativas do Node (`src/server/auth/`)** pelos motivos:
1. **Coleção única de usuários:** Better Auth cria e gerencia coleções próprias (`user`, `session`, `account`) separadas do Mongoose, exigindo sincronização com nossa coleção `User` (papéis, pastorais, `status`, `googleSub`). Com o fluxo direto, existe uma única fonte de verdade (`User`).
2. **Controle total da allowlist e desativação imediata:** `authenticateGoogleProfile()` aplica exatamente as regras de `email_verified`, casamento por `googleSub`, bootstrap de `ADMIN_EMAILS`, recusa com `AuditLog login_denied` e verificação de `User.status === "active"` em cada requisição protegida (`getSessionUser()`).
3. **Zero dependência externa obsoleta ou beta** e compatibilidade nativa com `src/proxy.ts` e Server Actions do Next.js 16.
4. **Provedor simulado para E2E** (`POST /api/auth/e2e-login`) reutiliza exatamente o mesmo `authenticateGoogleProfile()` e é recusado tanto em `src/lib/env.ts` quanto na rota quando `NODE_ENV === "production"`.

## Consequências
Sem senha para guardar e sem e-mail transacional. Quem não tem conta Google precisa criar uma. Em produção, a tela de consentimento do Google deve estar em modo de produção (ver `docs/07`).
