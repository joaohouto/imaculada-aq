# 0005 · Cloudinary só para imagens do site; fotos de celebração no Drive

- **Status:** Aceita
- **Data:** 2026-12

## Contexto
A Pascom produz muitas fotos por celebração, hoje guardadas em drives. Hospedar tudo no site esgotaria rapidamente o plano gratuito de imagens, e as fotos têm questões de privacidade (menores).

## Decisão
- Cloudinary guarda só capas de álbum, imagens de notícia e fotos institucionais.
- Álbuns guardam apenas o **link** do Drive (ou serviço equivalente permitido); o card abre em nova aba.
- Abstração `ImageStorage` (`upload`, `url`, `delete`) para trocar de provedor sem refatorar.
- Poucos presets nomeados de transformação, para limitar consumo de créditos.
- Painel mostra o uso do plano.

## Consequências
Cuidado com os créditos mensais do plano gratuito (armazenamento, transformações e banda compartilham o mesmo saldo). Se excedidos, o serviço pode restringir a conta. Enviar imagens já reduzidas. O servidor **não** acessa os links do Drive (evita SSRF).
