import type { Metadata } from "next";
import { loadTourConfig } from "@/lib/tour";
import { Tour360Viewer } from "@/ui/tour/tour-360-viewer";

export const metadata: Metadata = {
  title: "Tour Virtual 360°",
  description:
    "Visite a Igreja Matriz Nossa Senhora da Imaculada Conceição em 360° interativo, explorando a fachada, a nave central e o presbitério.",
};

export default async function Tour360Page({
  searchParams,
}: {
  readonly searchParams: Promise<{ calibrar?: string }>;
}) {
  const params = await searchParams;
  const config = loadTourConfig();
  const calibrateMode =
    process.env.NODE_ENV !== "production" && params.calibrar === "1";

  return <Tour360Viewer config={config} calibrateMode={calibrateMode} />;
}
