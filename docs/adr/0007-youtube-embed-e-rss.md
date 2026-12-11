# 0007 · Integração com YouTube por embed + RSS

- **Status:** Aceita, com validações pendentes
- **Data:** 2026-12

## Contexto
A paróquia transmite pelo YouTube a missa de domingo à noite e a de quinta-feira, ambas **públicas**, mas nem sempre há transmissão. Canal: `@imaculadaconceicaoms`, ID `UC0drZ2N8GyS0KtcTpdG4Rjg` (validar).

## Decisão
1. **Ao vivo:** `iframe` com o endereço de incorporação por canal (`/embed/live_stream?channel=<ID>`), carregado **somente após clique** (fachada com imagem). O ID do canal é um dado de `SiteSettings`.
2. **Quando exibir:** pela agenda (`livestreamState`): faixas com `broadcastPlanned`, dentro da janela configurável (padrão 15 min antes até 90 min depois), exceto se houver `LivestreamOverride` de cancelamento marcado manualmente.
3. **Gravações recentes:** feed RSS do canal, buscado no servidor, validado e em cache. Falha → lista vazia, sem erro de página.
4. **Sem YouTube Data API no MVP** (chave, cota e manutenção).
5. Botão "Assistir no YouTube" sempre visível, como saída se o embed falhar.

## Validações obrigatórias na tarefa E4-3 (registrar o resultado aqui)
- [ ] O ID do canal corresponde ao canal da paróquia.
- [ ] O endereço de incorporação por canal funciona em uma transmissão real. Fontes indicam que ele resolve para a transmissão em andamento, mas há relatos de que **não é um recurso documentado** e pode falhar sem transmissão ativa; por isso o cancelamento manual e o botão de saída.
- [ ] O mesmo endereço funciona no domínio de privacidade aprimorada (`youtube-nocookie.com`). Se não funcionar, usar o domínio padrão e ajustar a CSP e a política de privacidade.
- [ ] O feed RSS do canal responde e lista os vídeos esperados.
- [ ] Comportamento do player quando **não** há transmissão (para o texto da interface).

## Consequências
A detecção de "ao vivo" é baseada em horário previsto, não em estado real do YouTube. A Pascom precisa marcar cancelamentos. Se isso se mostrar insuficiente, avaliar a YouTube Data API em novo ADR.
