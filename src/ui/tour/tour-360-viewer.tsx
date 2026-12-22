"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeftIcon, CompassIcon, CopyIcon } from "@phosphor-icons/react";
import { toast } from "sonner";
import type { TourConfig, TourScene } from "@/domain/tour/schema";

import "@photo-sphere-viewer/core/index.css";
import "@photo-sphere-viewer/markers-plugin/index.css";
import "@photo-sphere-viewer/virtual-tour-plugin/index.css";

export interface Tour360ViewerProps {
  readonly config: TourConfig;
  readonly calibrateMode?: boolean;
}

interface CalibratedPoint {
  readonly yawDeg: number;
  readonly pitchDeg: number;
}

function degToRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function radToRoundedDeg(rad: number): number {
  let deg = Math.round((rad * 180) / Math.PI);
  while (deg > 180) deg -= 360;
  while (deg < -180) deg += 360;
  return deg;
}

export function Tour360Viewer({
  config,
  calibrateMode = false,
}: Tour360ViewerProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const gyroPluginRef = React.useRef<{
    isEnabled: () => boolean;
    start: (moveMode?: "smooth" | "fast") => Promise<void>;
    stop: () => void;
  } | null>(null);

  const [currentSceneId, setCurrentSceneId] = React.useState<string>(
    config.initialSceneId,
  );
  const [viewerError, setViewerError] = React.useState<string | null>(null);
  const [gyroSupported, setGyroSupported] = React.useState(false);
  const [gyroEnabled, setGyroEnabled] = React.useState(false);
  const [calibratedPoint, setCalibratedPoint] =
    React.useState<CalibratedPoint | null>(null);

  const currentScene: TourScene =
    config.scenes.find((scene) => scene.id === currentSceneId) ??
    config.scenes[0]!;

  React.useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let viewerInstance: { destroy: () => void } | null = null;

    async function mountViewer() {
      try {
        const [
          { Viewer },
          { MarkersPlugin },
          { VirtualTourPlugin },
          { GyroscopePlugin },
        ] = await Promise.all([
          import("@photo-sphere-viewer/core"),
          import("@photo-sphere-viewer/markers-plugin"),
          import("@photo-sphere-viewer/virtual-tour-plugin"),
          import("@photo-sphere-viewer/gyroscope-plugin"),
        ]);

        if (cancelled || !containerRef.current) return;

        const prefersReducedMotion =
          typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const initialScene =
          config.scenes.find((s) => s.id === config.initialSceneId) ??
          config.scenes[0]!;

        const nodes = config.scenes.map((scene) => ({
          id: scene.id,
          panorama: scene.panorama,
          name: scene.name,
          caption: scene.name,
          links: scene.links.map((link) => ({
            nodeId: link.nodeId,
            position: {
              yaw: degToRad(link.yaw),
              pitch: degToRad(link.pitch),
            },
            data: { label: link.label },
          })),
        }));

        const viewer = new Viewer({
          container: containerRef.current,
          defaultYaw: degToRad(initialScene.defaultYaw),
          defaultPitch: degToRad(initialScene.defaultPitch),
          defaultZoomLvl: 0,
          mousewheelCtrlKey: false,
          touchmoveTwoFingers: false,
          navbar: ["zoom", "caption", "gyroscope", "fullscreen"],
          lang: {
            zoom: "Zoom",
            zoomOut: "Diminuir zoom",
            zoomIn: "Aumentar zoom",
            moveUp: "Olhar para cima",
            moveDown: "Olhar para baixo",
            moveLeft: "Girar à esquerda",
            moveRight: "Girar à direita",
            gyroscope: "Giroscópio",
            fullscreen: "Tela cheia",
            loadError: "Não foi possível carregar este panorama 360°.",
            loading: "Carregando panorama 360°...",
          },
          plugins: [
            MarkersPlugin,
            [
              GyroscopePlugin,
              {
                touchmove: true,
                roll: true,
                moveMode: "smooth",
              },
            ],
            [
              VirtualTourPlugin,
              {
                dataMode: "client",
                positionMode: "manual",
                renderMode: "3d",
                startNodeId: config.initialSceneId,
                preload: true,
                nodes,
                transitionOptions: prefersReducedMotion
                  ? { showLoader: true, effect: "none", rotation: false }
                  : {
                      showLoader: true,
                      effect: "fade",
                      speed: "20rpm",
                      rotation: true,
                    },
                getLinkTooltip: (
                  _content: string,
                  link: { data?: { label?: string } },
                  node: { name?: string },
                ) => link.data?.label || node.name || "Ir para ambiente",
              },
            ],
          ],
        });

        viewerInstance = viewer;

        const gyroPlugin = viewer.getPlugin(GyroscopePlugin) as unknown as {
          isSupported: () => Promise<boolean>;
          isEnabled: () => boolean;
          start: (moveMode?: "smooth" | "fast") => Promise<void>;
          stop: () => void;
          addEventListener: (
            type: string,
            listener: (event: { gyroscopeEnabled: boolean }) => void,
          ) => void;
        } | null;

        if (gyroPlugin) {
          gyroPluginRef.current = gyroPlugin;
          gyroPlugin.addEventListener("gyroscope-updated", (event) => {
            if (!cancelled) {
              setGyroEnabled(Boolean(event.gyroscopeEnabled));
            }
          });
          void gyroPlugin.isSupported().then((supported) => {
            if (!cancelled) {
              setGyroSupported(supported);
            }
          });
        }

        const virtualTour = viewer.getPlugin(VirtualTourPlugin) as unknown as {
          addEventListener: (
            type: string,
            listener: (event: { node: { id: string } }) => void,
          ) => void;
        } | null;

        if (virtualTour) {
          virtualTour.addEventListener("node-changed", (event) => {
            if (!cancelled && event.node?.id) {
              setCurrentSceneId(event.node.id);
              setCalibratedPoint(null);
            }
          });
        }

        if (calibrateMode) {
          viewer.addEventListener("click", (event) => {
            if (cancelled || !event.data) return;
            setCalibratedPoint({
              yawDeg: radToRoundedDeg(event.data.yaw),
              pitchDeg: radToRoundedDeg(event.data.pitch),
            });
          });
        }

        setViewerError(null);
      } catch {
        if (!cancelled) {
          setViewerError(
            "Seu navegador não conseguiu inicializar o visualizador 360° (WebGL indisponível).",
          );
        }
      }
    }

    void mountViewer();

    return () => {
      cancelled = true;
      gyroPluginRef.current = null;
      if (viewerInstance) {
        try {
          viewerInstance.destroy();
        } catch {
          // Ignora erros de limpeza ao desmontar
        }
      }
    };
  }, [config, calibrateMode]);

  async function handleToggleGyroscope() {
    const plugin = gyroPluginRef.current;
    if (!plugin) return;

    if (plugin.isEnabled()) {
      plugin.stop();
      setGyroEnabled(false);
      return;
    }

    try {
      await plugin.start("smooth");
      setGyroEnabled(true);
    } catch {
      setGyroEnabled(false);
      toast.error(
        "Não foi possível ativar o giroscópio. Verifique a permissão de sensores de movimento.",
      );
    }
  }

  async function handleCopyCoordinates() {
    if (!calibratedPoint) return;
    const snippet = `"yaw": ${calibratedPoint.yawDeg}, "pitch": ${calibratedPoint.pitchDeg}`;
    try {
      await navigator.clipboard.writeText(snippet);
      toast.success("Coordenadas copiadas.");
    } catch {
      toast.error("Não foi possível copiar automaticamente.");
    }
  }

  return (
    <div
      data-surface="dark"
      className="relative h-dvh w-full overflow-hidden bg-black"
    >
      <h1 className="sr-only">Tour Virtual 360° · {currentScene.name}</h1>

      {/* Botões flutuantes no topo */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-4">
        <Link
          href="/"
          aria-label="Voltar para o início"
          className="pointer-events-auto flex size-12 items-center justify-center rounded-none border border-[var(--color-branco)]/25 bg-[var(--color-branco)]/10 text-[var(--color-branco)] backdrop-blur-md transition-colors hover:bg-[var(--color-branco)]/20"
        >
          <ArrowLeftIcon aria-hidden="true" weight="bold" className="size-4" />
        </Link>

        <div className="pointer-events-auto flex items-center gap-2">
          {gyroSupported && (
            <button
              type="button"
              aria-pressed={gyroEnabled}
              onClick={handleToggleGyroscope}
              className={`inline-flex h-12 cursor-pointer items-center gap-2 rounded-none border px-3.5 text-sm font-semibold backdrop-blur-md transition-colors ${
                gyroEnabled
                  ? "border-[var(--color-ouro-claro)] bg-[var(--color-azul-mariano)]/90 text-[var(--color-branco)]"
                  : "border-[var(--color-branco)]/25 bg-[var(--color-branco)]/10 text-[var(--color-branco)] hover:bg-[var(--color-branco)]/20"
              }`}
            >
              <CompassIcon
                aria-hidden="true"
                weight={gyroEnabled ? "fill" : "regular"}
                className="size-4"
              />
              <span>{gyroEnabled ? "Giroscópio ativo" : "Giroscópio"}</span>
            </button>
          )}

          {calibrateMode && (
            <div className="flex items-center gap-2 rounded-[var(--radius-pill)] border border-[var(--color-branco)]/25 bg-[var(--color-azul-profundo)]/85 px-3.5 py-2 font-mono text-xs text-[var(--color-branco)] shadow-md backdrop-blur-md">
              <span>
                {calibratedPoint
                  ? `${currentScene.id} · yaw: ${calibratedPoint.yawDeg}, pitch: ${calibratedPoint.pitchDeg}`
                  : "Clique na imagem para ler yaw/pitch"}
              </span>
              {calibratedPoint && (
                <button
                  type="button"
                  onClick={handleCopyCoordinates}
                  aria-label="Copiar coordenadas"
                  className="inline-flex size-7 cursor-pointer items-center justify-center rounded-none bg-[var(--color-branco)]/15 hover:bg-[var(--color-branco)]/25"
                >
                  <CopyIcon
                    aria-hidden="true"
                    weight="regular"
                    className="size-4"
                  />
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Visualizador 360° ocupando 100% da tela */}
      {viewerError ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center text-[var(--color-branco)]">
          <CompassIcon
            aria-hidden="true"
            weight="light"
            className="size-12 text-[var(--color-ouro-claro)]"
          />
          <p className="max-w-md text-base">{viewerError}</p>
        </div>
      ) : (
        <div
          ref={containerRef}
          aria-label={`Visualizador 360°: ${currentScene.name}`}
          className="h-full w-full"
        />
      )}
    </div>
  );
}
