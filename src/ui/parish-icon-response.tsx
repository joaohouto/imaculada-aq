import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { COLORS } from "@/ui/tokens";

const ICON_ASPECT_RATIO = 587 / 524;

let cachedDataUri: string | null = null;

function getParishIconDataUri(): string {
  if (cachedDataUri) return cachedDataUri;
  const svgSource = readFileSync(
    path.join(process.cwd(), "public", "icon.svg"),
    "utf8",
  );
  const whiteSvg = svgSource.replace(
    /fill="[^"]*"/g,
    `fill="${COLORS.branco}"`,
  );
  cachedDataUri = `data:image/svg+xml;base64,${Buffer.from(whiteSvg, "utf8").toString("base64")}`;
  return cachedDataUri;
}

export function createParishIconResponse(
  size: number,
  options?: { rounded?: boolean },
) {
  void options;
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
        background: COLORS.azulProfundo,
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
