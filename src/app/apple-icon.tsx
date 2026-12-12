import { createParishIconResponse } from "@/ui/parish-icon-response";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  // O iOS aplica a máscara de cantos arredondados automaticamente; fundo quadrado evita bordas pretas.
  return createParishIconResponse(size.width, { rounded: false });
}
