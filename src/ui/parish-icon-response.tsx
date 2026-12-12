import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

const ICON_ASPECT_RATIO = 587 / 524;

let cachedDataUri: string | null = null;

function getParishIconDataUri(): string {
  if (cachedDataUri) return cachedDataUri;
  const svgBuffer = readFileSync(
    path.join(process.cwd(), "public", "icon.svg"),
  );
  cachedDataUri = `data:image/svg+xml;base64,${svgBuffer.toString("base64")}`;
  return cachedDataUri;
}

export function createParishIconResponse(
  size: number,
  options?: { rounded?: boolean },
) {
  const rounded = options?.rounded ?? true;
  const radius = rounded ? Math.max(3, Math.round(size * 0.1)) : 0;
  const imageHeight = Math.round(size / ICON_ASPECT_RATIO);
  const src = getParishIconDataUri();

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        padding: 0,
        margin: 0,
        overflow: "hidden",
        borderRadius: radius,
        background:
          "linear-gradient(180deg, #dce9f6 0%, #eef5fc 60%, #fdfcfa 100%)",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        width={size}
        height={imageHeight}
        style={{
          width: size,
          height: imageHeight,
          display: "flex",
        }}
      />
    </div>,
    {
      width: size,
      height: size,
    },
  );
}
