# 0014 · Tour virtual 360° com Photo Sphere Viewer

- **Status:** Aceita
- **Data:** 2026-12

## Contexto
Queremos oferecer uma visita virtual 360° interativa (estilo Google Street View) pela Igreja Matriz Nossa Senhora da Imaculada Conceição, conectando múltiplas *photo spheres* (fachada, nave central, presbitério/altar, etc.) sem depender de plataformas pagas nem aumentar o peso das demais páginas do site.

## Decisão
1. **Biblioteca:** `@photo-sphere-viewer/core`, `@photo-sphere-viewer/virtual-tour-plugin`, `@photo-sphere-viewer/markers-plugin` e `three` (todas licença MIT, custo zero).
2. **Carregamento isolado:** o visualizador é um componente cliente montado dinamicamente apenas na rota `/tour-360`, sem impactar o bundle da Home ou de outras páginas.
3. **Dados no repositório (ADR-0003):** as cenas, descrições e conexões (`yaw`/`pitch`) vivem em `src/content/tour-360/scenes.json`, validadas com Zod em `src/domain/tour/schema.ts`.
4. **Imagens estáticas em `public/tour-360/` (ADR-0005):** as *photo spheres* equirretangulares (`2:1`) ficam versionadas como arquivos estáticos otimizados em `public/tour-360/` (servidas pela CDN da Vercel), preservando a cota gratuita do Cloudinary.
5. **Acessibilidade e calibração:** além das setas 3D no panorama, há um seletor de ambientes operável por teclado abaixo do visualizador, respeito a `prefers-reduced-motion`, e um modo `?calibrar=1` em ambiente de desenvolvimento para copiar `yaw`/`pitch` ao posicionar novas conexões.

## Consequências
- Alterar ou adicionar novas *photo spheres* exige um PR (revisão e histórico gratuitos, adequado a conteúdo estável).
- Enquanto as fotos oficiais da Matriz não são capturadas, o tour pode exibir imagens ilustrativas com aviso explícito na interface (`isPlaceholder: true`).
