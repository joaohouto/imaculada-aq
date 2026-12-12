import { createParishIconResponse } from "@/ui/parish-icon-response";

const ICON_SIZES = [
  { id: "32", width: 32, height: 32 },
  { id: "48", width: 48, height: 48 },
  { id: "192", width: 192, height: 192 },
  { id: "512", width: 512, height: 512 },
] as const;

export function generateImageMetadata() {
  return ICON_SIZES.map((item) => ({
    id: item.id,
    size: { width: item.width, height: item.height },
    contentType: "image/png",
  }));
}

export default async function Icon({ id }: { id: Promise<string | number> }) {
  const resolvedId = String(await id);
  const match = ICON_SIZES.find((item) => item.id === resolvedId);
  const size = match?.width ?? 32;

  return createParishIconResponse(size, { rounded: true });
}
