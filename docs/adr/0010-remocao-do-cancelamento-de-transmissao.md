# ADR-0010 · Remoção do cancelamento manual de transmissão

- **Status:** Aceito (substitui a parte de cancelamento manual do ADR-0007)
- **Data:** 2026-12-12

## Contexto

O desenho inicial previa uma entidade `LivestreamOverride` e uma tela `/painel/transmissao` para a Pascom "cancelar" uma transmissão prevista caso houvesse problema técnico. Na prática pastoral, quando há imprevisto técnico a equipe está ocupada resolvendo o equipamento e dificilmente entra no painel para clicar em "cancelar". Além disso, exibir um selo "Ao vivo" sem confirmação em tempo real da API do YouTube pode induzir o visitante a erro.

## Decisão

1. Remover completamente a entidade `LivestreamOverride`, a rota `/painel/transmissao` e o estado `cancelled` de `livestreamState`.
2. Manter a configuração da janela (`minutesBefore`, `minutesAfter`) em `/painel/configuracoes`.
3. Adotar linguagem honesta na interface pública: selo **"Transmissão prevista"** dentro da janela, texto **"Transmissão prevista para as HHhMM"** e aviso claro **"Se a transmissão não começar, assista diretamente pelo YouTube da paróquia."**

## Consequências

- Menos código morto e menos atrito operacional para voluntários da Pascom.
- Comunicação transparente com o paroquiano sem depender de quota da YouTube Data API v3.
