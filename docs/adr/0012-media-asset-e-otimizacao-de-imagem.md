# ADR-0012 · Entidade MediaAsset, otimização WebP e blur LQIP

- **Status:** Aceito
- **Data:** 2026-12-12

## Contexto

Imagens enviadas ao Cloudinary precisavam de rastreabilidade (quem enviou, tamanho, onde está em uso) e possibilidade de exclusão segura sem quebrar páginas em produção. Além disso, fotos enviadas de celulares costumam ser pesadas (JPEG/PNG de vários megabytes).

## Decisão

1. Criar a coleção `MediaAsset` (`src/server/db/models/media.model.ts`) registrando `publicId`, `url`, `folder`, `mimeType`, `sizeBytes`, dimensões e `uploadedBy`.
2. O navegador converte e redimensiona imagens para **WebP** antes do envio (`src/lib/optimize-image.ts`) como conveniência de banda; o **servidor** valida obrigatoriamente MIME permitido e tamanho máximo (5 MB) em `/api/painel/uploads/sign` e `/api/painel/media`.
3. A exclusão em `/painel/midia` verifica todas as referências no banco (notícias, álbuns, linktree, clero, pastorais e comunidades) e **bloqueia a exclusão** se a imagem estiver em uso, listando onde aparece.
4. Coordenadores veem e gerenciam apenas os próprios envios; papéis institucionais veem todo o acervo e o resumo de consumo do plano gratuito do Cloudinary (25 GB / 25 créditos).
5. O componente `OptimizedImage` aplica lazy loading e placeholder blur LQIP gerado via transformação de URL do Cloudinary.

## Consequências

- Menor consumo do plano gratuito do Cloudinary e carregamento mais rápido em conexões móveis.
- Proteção contra exclusão acidental de imagens ativas no site público.
