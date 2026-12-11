# 0004 · Login só com Google, para e-mails cadastrados

- **Status:** Aceita quanto ao modelo; **biblioteca a validar** antes de E1-4
- **Data:** 2026-12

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

## Biblioteca: ponto em aberto
O Auth.js (NextAuth v5) passou a ser mantido pela equipe do Better Auth desde setembro de 2025, em modo de manutenção (correções de segurança), e a recomendação oficial para projetos novos é o **Better Auth**. A versão 5 do Auth.js ainda é marcada como beta.

O agente deve, **antes de E1-4**:
1. Ler a documentação atual de **Better Auth** (preferida) e de **Auth.js v5**.
2. Verificar: provedor Google, adaptador para MongoDB, ganchos para recusar a criação de usuário não cadastrado, controle de sessão por status, compatibilidade com a versão instalada do Next.js (inclusive a renomeação de `middleware` para `proxy` nas versões recentes).
3. Registrar aqui a escolha e os motivos, mudando o status para "Aceita".

Observação: com uma biblioteca que gerencia as próprias coleções de usuário e sessão, manter `User` (papel, pastorais, status) como coleção **da aplicação**, ligada pelo `googleSub` ou pelo e-mail normalizado.

## Consequências
Sem senha para guardar e sem e-mail transacional. Quem não tem conta Google precisa criar uma. Em produção, a tela de consentimento do Google deve estar em modo de produção (ver `docs/07`).
