# ADR-0013 · Armazenamento da foto de perfil Google (avatarUrl)

- **Status:** Aceito
- **Data:** 2026-12-12

## Contexto

No painel administrativo, exibir a foto de perfil da conta Google do voluntário melhora o reconhecimento rápido na barra superior e na gestão de usuários, sem exigir que cada voluntário envie uma foto manualmente.

## Decisão

1. Armazenar o campo opcional `avatarUrl` (URL `picture` retornada pelo OAuth do Google) na entidade `User`, atualizado a cada login.
2. Liberar explicitamente a origem `https://lh3.googleusercontent.com` na diretiva `img-src` da CSP do painel (`next.config.ts`).
3. O componente `UserAvatar` implementa fallback automático para as iniciais do nome caso a URL esteja ausente ou falhe ao carregar (`onError`).
4. Documentar explicitamente a coleta de `avatarUrl` na página pública `/privacidade` (`src/content/privacidade.mdx`) em conformidade com a LGPD.

## Consequências

- Identificação visual imediata no painel sem armazenamento binário extra.
- Nenhuma quebra visual caso o Google altere ou indisponibilize temporariamente a URL da foto.
