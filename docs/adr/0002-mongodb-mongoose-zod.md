# 0002 · MongoDB Atlas com Mongoose e Zod

- **Status:** Aceita
- **Data:** 2026-12

## Contexto
A preferência inicial era Prisma. A documentação do Prisma indica que o suporte a MongoDB na versão 7 ainda está "por vir", recomendando permanecer na série 6 (6.19) por enquanto. Um projeto pensado para durar anos não deve depender de uma versão fora da linha principal.

## Opções consideradas
1. Prisma 6.19 + MongoDB: funciona hoje, mas preso a versão antiga.
2. **Mongoose + Zod:** padrão consolidado com MongoDB; Zod garante validação e tipos nas bordas.
3. Trocar para Postgres (Neon, Supabase) mantendo Prisma: o modelo é bastante relacional, mas o Atlas já foi escolhido.

## Decisão
MongoDB Atlas (cluster gratuito) com **Mongoose** e **Zod**. Zod é a fonte da verdade nas fronteiras; Mongoose descreve apenas a persistência.

## Consequências
- Camada de repositórios obrigatória (páginas e actions nunca importam models).
- Teste de consistência entre schemas Zod e models.
- Atenção a limites do plano gratuito do Atlas: armazenamento, operações por segundo e conexões em ambiente serverless (conexão em singleton).
- Plano gratuito não é backup: ver `docs/07`.
