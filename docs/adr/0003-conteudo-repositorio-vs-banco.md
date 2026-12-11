# 0003 · Conteúdo estável no repositório, dinâmico no banco

- **Status:** Aceita
- **Data:** 2026-12

## Contexto
Sacramentos e institucional mudam raramente; horários, eventos, notícias e álbuns mudam com frequência e por pessoas sem acesso ao código.

## Decisão
- **MDX no repositório:** história, A Matriz (parte estática), sacramentos, ABINC (parte estática), privacidade e regras de visitação.
- **Banco:** horários, exceções, eventos, notícias, álbuns, comunidades, pastorais, clero, banners, links e configurações.

## Consequências
Alterar texto estático exige um PR (revisão e histórico gratuitos). Dados que parecem estáticos mas mudam (turma de catequese aberta, prazos, contatos) **vão para o banco**. Se editar sacramentos pelo painel virar necessidade, abrir novo ADR.
