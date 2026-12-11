# Registros de decisão (ADR)

Cada decisão técnica relevante vira um arquivo curto: contexto, decisão, consequências. Para criar um novo, copie `_modelo.md`, numere em sequência e atualize esta tabela.

| # | Decisão | Status |
|---|---|---|
| 0001 | Next.js + TypeScript próprio, sem CMS pronto (Strapi) | Aceita |
| 0002 | MongoDB Atlas com Mongoose e Zod (sem Prisma) | Aceita |
| 0003 | Conteúdo estável no repositório (MDX), conteúdo dinâmico no banco | Aceita |
| 0004 | Login só com Google, para e-mails cadastrados | Aceita (biblioteca **a validar**) |
| 0005 | Cloudinary só para imagens do site; fotos de celebração ficam no Drive | Aceita |
| 0006 | Hospedagem na Vercel (plano gratuito) com ressalva de uso não comercial | Proposta (depende de consulta) |
| 0007 | Integração com YouTube por embed + RSS, sem API no MVP | Aceita (validações **pendentes**) |
| 0008 | Horários resolvidos por função pura, fuso fixo e datas civis em texto | Aceita |
| 0009 | Componentes base com shadcn/ui e ícones com Phosphor Icons | Aceita |

Status possíveis: Proposta · Aceita · Substituída por NNNN · Rejeitada.
