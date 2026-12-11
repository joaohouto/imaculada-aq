# 0006 · Hospedagem na Vercel (plano gratuito) com ressalva

- **Status:** Proposta (depende de consulta ao suporte)
- **Data:** 2026-12

## Contexto
O plano gratuito da Vercel (Hobby) é destinado a uso pessoal e não comercial, e a política de uso justo considera "pedido de doações" como uso comercial. O site é de uma entidade religiosa sem fins lucrativos, sem pagamento ou oferta online, mas com a página da ABINC pedindo doação de **itens** (roupas, alimentos).

## Decisão
Seguir na Vercel enquanto: (1) não houver pagamento nem oferta financeira online; (2) a consulta ao suporte da Vercel, feita antes do go-live, confirmar que o uso é permitido (incluindo a página de doação de itens da ABINC). Registrar a resposta aqui.

## Plano B
Se a resposta for negativa: plano pago (cerca de 20 dólares por mês na data da pesquisa, a reconfirmar) ou hospedagem alternativa para Next.js. Para tornar a migração barata:
- Não usar serviços exclusivos da Vercel (KV, Blob, Edge Config etc.). O banco é o Atlas, as imagens são do Cloudinary.
- Variáveis de ambiente documentadas em `docs/07`.
- Nada de lógica dependente de recursos proprietários de cache; usar apenas as APIs padrão do Next.js.

## Consequências
Contas pausadas por excesso de uso no plano gratuito são um risco no pico da Novena: monitorar o uso (ver `docs/07`).
