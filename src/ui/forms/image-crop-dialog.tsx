"use client";

import * as React from "react";
import {
  ArrowCounterClockwiseIcon,
  CropIcon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  SpinnerGapIcon,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  clampCropOffset,
  computeDisplayedSize,
  exportCroppedImage,
  type CropOffset,
} from "@/lib/crop-image";

export interface ImageCropDialogProps {
  readonly file: File | null;
  readonly previewUrl: string | null;
  readonly aspectRatio: number;
  readonly outputWidth: number;
  readonly outputHeight: number;
  readonly onCancel: () => void;
  readonly onConfirm: (croppedFile: File) => void;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.05;

export function ImageCropDialog(props: ImageCropDialogProps) {
  if (!props.file || !props.previewUrl) return null;
  const fileKey = `${props.file.name}-${props.file.size}-${props.file.lastModified}`;
  return (
    <ImageCropDialogInner
      key={fileKey}
      {...props}
      file={props.file}
      previewUrl={props.previewUrl}
    />
  );
}

function ImageCropDialogInner({
  file,
  previewUrl,
  aspectRatio,
  outputWidth,
  outputHeight,
  onCancel,
  onConfirm,
}: Omit<ImageCropDialogProps, "file" | "previewUrl"> & {
  readonly file: File;
  readonly previewUrl: string;
}) {
  const [frameEl, setFrameEl] = React.useState<HTMLDivElement | null>(null);
  const dragStartRef = React.useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originOffset: CropOffset;
  } | null>(null);

  const [naturalSize, setNaturalSize] = React.useState<{
    width: number;
    height: number;
  } | null>(null);
  const [frameSize, setFrameSize] = React.useState<{
    width: number;
    height: number;
  } | null>(null);
  const [zoom, setZoom] = React.useState(1);
  const [offset, setOffset] = React.useState<CropOffset>({ x: 0, y: 0 });
  const [dragging, setDragging] = React.useState(false);
  const [processing, setProcessing] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!frameEl) return;

    const updateFrameSize = () => {
      const width = frameEl.clientWidth;
      const height = frameEl.clientHeight;
      if (width > 0 && height > 0) {
        setFrameSize({ width, height });
      }
    };

    updateFrameSize();
    const observer = new ResizeObserver(updateFrameSize);
    observer.observe(frameEl);
    return () => observer.disconnect();
  }, [frameEl]);

  const dims =
    naturalSize && frameSize
      ? {
          naturalWidth: naturalSize.width,
          naturalHeight: naturalSize.height,
          frameWidth: frameSize.width,
          frameHeight: frameSize.height,
          zoom,
        }
      : null;

  const displayed = dims ? computeDisplayedSize(dims) : null;
  const clampedOffset = dims ? clampCropOffset(offset, dims) : { x: 0, y: 0 };

  function updateZoom(nextZoom: number) {
    const clampedZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, nextZoom));
    setZoom(clampedZoom);
    if (naturalSize && frameSize) {
      setOffset((prev) =>
        clampCropOffset(prev, {
          naturalWidth: naturalSize.width,
          naturalHeight: naturalSize.height,
          frameWidth: frameSize.width,
          frameHeight: frameSize.height,
          zoom: clampedZoom,
        }),
      );
    }
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (!dims) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStartRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originOffset: clampedOffset,
    };
    setDragging(true);
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragStartRef.current;
    if (!drag || drag.pointerId !== event.pointerId || !dims) return;

    const nextOffset = clampCropOffset(
      {
        x: drag.originOffset.x + (event.clientX - drag.startX),
        y: drag.originOffset.y + (event.clientY - drag.startY),
      },
      dims,
    );
    setOffset(nextOffset);
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    if (dragStartRef.current?.pointerId === event.pointerId) {
      dragStartRef.current = null;
      setDragging(false);
    }
  }

  function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
    if (!dims) return;
    event.preventDefault();
    const step = event.deltaY < 0 ? 0.1 : -0.1;
    updateZoom(zoom + step);
  }

  async function handleConfirm() {
    if (!file || !dims) return;
    setProcessing(true);
    setError(null);
    try {
      const croppedFile = await exportCroppedImage(file, clampedOffset, dims, {
        outputWidth,
        outputHeight,
        quality: 0.86,
      });
      onConfirm(croppedFile);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível recortar a imagem.",
      );
    } finally {
      setProcessing(false);
    }
  }

  return (
    <Dialog
      open={Boolean(file)}
      onOpenChange={(open) => {
        if (!open && !processing) {
          onCancel();
        }
      }}
    >
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-[family-name:var(--font-title)] text-xl text-[var(--color-azul-profundo)]">
            <CropIcon aria-hidden="true" weight="regular" className="size-5" />
            Recortar foto de capa
          </DialogTitle>
          <DialogDescription>
            Arraste a imagem para enquadrar e ajuste o zoom. O recorte final
            será salvo em {outputWidth}×{outputHeight} px (16:9), otimizado em
            WebP para o site.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div
            ref={setFrameEl}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            style={{ aspectRatio: String(aspectRatio) }}
            className={`relative w-full touch-none overflow-hidden border border-[var(--color-azul-profundo)]/30 bg-[var(--color-azul-profundo)] select-none ${
              dragging ? "cursor-grabbing" : "cursor-grab"
            }`}
          >
            {previewUrl && (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={previewUrl}
                alt="Pré-visualização para recorte"
                draggable={false}
                onLoad={(e) => {
                  const img = e.currentTarget;
                  if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                    setNaturalSize({
                      width: img.naturalWidth,
                      height: img.naturalHeight,
                    });
                  }
                }}
                style={
                  displayed && frameSize
                    ? {
                        width: `${displayed.width}px`,
                        height: `${displayed.height}px`,
                        left: `${(frameSize.width - displayed.width) / 2 + clampedOffset.x}px`,
                        top: `${(frameSize.height - displayed.height) / 2 + clampedOffset.y}px`,
                      }
                    : { opacity: 0 }
                }
                className="pointer-events-none absolute max-w-none"
              />
            )}

            {/* Grade guia 3x3 (regra dos terços) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
            >
              <div className="border-r border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-r border-b border-white/25" />
              <div className="border-b border-white/25" />
              <div className="border-r border-white/25" />
              <div className="border-r border-white/25" />
              <div />
            </div>
          </div>

          {/* Controle de zoom + centralizar */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-1 items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Diminuir zoom"
                disabled={zoom <= MIN_ZOOM || processing}
                onClick={() => updateZoom(zoom - 0.15)}
              >
                <MagnifyingGlassMinusIcon
                  aria-hidden="true"
                  weight="regular"
                  className="size-4"
                />
              </Button>

              <input
                type="range"
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={ZOOM_STEP}
                value={zoom}
                disabled={processing}
                onChange={(e) => updateZoom(Number(e.target.value))}
                aria-label="Zoom do recorte"
                className="h-2 flex-1 cursor-pointer accent-[var(--color-azul-mariano)]"
              />

              <Button
                type="button"
                variant="outline"
                size="icon"
                aria-label="Aumentar zoom"
                disabled={zoom >= MAX_ZOOM || processing}
                onClick={() => updateZoom(zoom + 0.15)}
              >
                <MagnifyingGlassPlusIcon
                  aria-hidden="true"
                  weight="regular"
                  className="size-4"
                />
              </Button>

              <span className="w-12 text-right text-xs font-semibold tabular-nums text-[var(--color-tinta-suave)]">
                {zoom.toFixed(1)}×
              </span>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={processing}
              onClick={() => {
                setZoom(1);
                setOffset({ x: 0, y: 0 });
              }}
            >
              <ArrowCounterClockwiseIcon
                aria-hidden="true"
                weight="regular"
                className="size-4"
              />
              Centralizar
            </Button>
          </div>

          {error && (
            <p
              role="alert"
              className="text-sm font-semibold text-[var(--color-alerta)]"
            >
              {error}
            </p>
          )}

          <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--color-borda)] pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={processing}
              onClick={onCancel}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              disabled={!dims || processing}
              onClick={handleConfirm}
            >
              {processing ? (
                <SpinnerGapIcon
                  aria-hidden="true"
                  weight="light"
                  className="size-4 animate-spin"
                />
              ) : (
                <CropIcon
                  aria-hidden="true"
                  weight="regular"
                  className="size-4"
                />
              )}
              {processing ? "Processando..." : "Recortar e enviar"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
