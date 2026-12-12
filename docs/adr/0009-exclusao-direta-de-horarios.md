# ADR-0009 · Exclusão direta de horários e exceções

- **Status:** Aceito
- **Data:** 2026-12-12

## Contexto

A regra geral do projeto (`AGENTS.md` regra #9) privilegia exclusão lógica (arquivar em vez de apagar) para manter histórico editorial. Entretanto, durante o uso real do painel pela equipe paroquial, observou-se que "arquivar" um horário regular de missa ou uma exceção de horário criada por engano polui a tela e não agrega valor histórico útil, pois o registro completo já fica preservado no `AuditLog`.

## Decisão

Horários regulares (`ScheduleEntry`) e exceções de horário (`ScheduleException`) constituem uma **exceção documentada** à regra de arquivamento: permitem **exclusão direta** pelos papéis autorizados (`admin`, `secretary`, `liturgy`), sempre exigindo confirmação na interface e gravando o evento no `AuditLog`.

Todas as demais entidades editoriais (notícias, álbuns, comunidades, pastorais, eventos, faixas de aviso, botões do linktree, usuários) mantêm o padrão **Editar · Arquivar/Restaurar · Excluir (somente admin com snapshot no `AuditLog`)**.

## Consequências

- Fluxo mais ágil e claro para secretaria e liturgia corrigirem horários.
- Nenhuma perda de rastreabilidade: toda exclusão continua registrada no `AuditLog`.
