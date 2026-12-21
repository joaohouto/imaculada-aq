"use client";

import * as React from "react";
import {
  ImageIcon,
  SpinnerGapIcon,
  TrashIcon,
  UploadSimpleIcon,
} from "@phosphor-icons/react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { optimizeImageToWebp } from "@/lib/optimize-image";
import { ImageCropDialog } from "@/ui/forms/image-crop-dialog";

export interface ImageCropConfig {
  readonly aspectRatio: number;
  readonly outputWidth: number;
  readonly outputHeight: number;
}

export interface ImageUploadFieldProps {
  readonly id: string;
  readonly name: string;
  readonly label: string;
  readonly folder: "posts" | "albums" | "institutional" | "links";
  readonly defaultValue?: string;
  readonly value?: string;
  readonly onValueChange?: (url: string) => void;
  readonly helperText?: string;
  readonly allowManualUrl?: boolean;
  readonly crop?: ImageCropConfig;
}

const ACCEPTED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_SIZE_BYTES = 5 * 1024 * 1024;
const MAX_RAW_CROP_BYTES = 12 * 1024 * 1024;

interface SignResponse {
  uploadUrl: string;
  apiKey: string;
  timestamp: number;
  folder: string;
  signature: string;
  error?: string;
}

export function ImageUploadField({
  id,
  name,
  label,
  folder,
  defaultValue = "",
  value: controlledValue,
  onValueChange,
  helperText,
  allowManualUrl = true,
  crop,
}: ImageUploadFieldProps) {
  const resolvedHelperText =
    helperText ??
    (crop
      ? `JPEG, PNG ou WebP (máx. 12 MB). Você poderá recortar em ${crop.outputWidth}×${crop.outputHeight} px antes do envio.`
      : "JPEG, PNG ou WebP (máx. 5 MB). Convertida automaticamente para WebP otimizado antes do envio.");

  const isControlled = controlledValue !== undefined;
  const [internalValue, setInternalValue] = React.useState(defaultValue);
  const [uploading, setUploading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [pendingCrop, setPendingCrop] = React.useState<{
    readonly file: File;
    readonly previewUrl: string;
  } | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  function closePendingCrop() {
    setPendingCrop((prev) => {
      if (prev) URL.revokeObjectURL(prev.previewUrl);
      return null;
    });
  }

  const currentUrl = isControlled ? controlledValue : internalValue;

  function setUrl(next: string) {
    if (!isControlled) {
      setInternalValue(next);
    }
    onValueChange?.(next);
  }

  async function uploadPreparedFile(file: File, skipOptimize = false) {
    setUploading(true);
    setError(null);
    try {
      const fileToSend = skipOptimize
        ? file
        : (
            await optimizeImageToWebp(file, {
              maxDimension: 1600,
              quality: 0.85,
            })
          ).file;

      const signRes = await fetch("/api/painel/uploads/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mimeType: fileToSend.type,
          sizeBytes: fileToSend.size,
          folder,
        }),
      });

      const signData = (await signRes.json()) as SignResponse;
      if (!signRes.ok) {
        throw new Error(
          signData.error ?? "Não foi possível autorizar o envio da imagem.",
        );
      }

      const formData = new FormData();
      formData.append("file", fileToSend);
      formData.append("api_key", signData.apiKey);
      formData.append("timestamp", String(signData.timestamp));
      formData.append("folder", signData.folder);
      formData.append("signature", signData.signature);

      const uploadRes = await fetch(signData.uploadUrl, {
        method: "POST",
        body: formData,
      });

      if (!uploadRes.ok) {
        const errPayload = (await uploadRes.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        throw new Error(
          errPayload?.error?.message
            ? `Cloudinary recusou o envio: ${errPayload.error.message}`
            : "Falha ao enviar a imagem para o Cloudinary. Verifique as credenciais e permissões da API Key.",
        );
      }

      const uploaded = (await uploadRes.json()) as {
        secure_url?: string;
        public_id?: string;
        bytes?: number;
        width?: number;
        height?: number;
      };
      const finalUrl = uploaded.secure_url ?? uploaded.public_id ?? "";
      if (!finalUrl) {
        throw new Error("Resposta de upload inválida.");
      }

      // Registra a imagem como entidade MediaAsset no banco para gestão e exclusão
      if (uploaded.public_id && uploaded.secure_url) {
        await fetch("/api/painel/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            publicId: uploaded.public_id,
            url: uploaded.secure_url,
            folder,
            mimeType: fileToSend.type,
            sizeBytes: uploaded.bytes ?? fileToSend.size,
            originalFilename: fileToSend.name,
            ...(uploaded.width ? { width: uploaded.width } : {}),
            ...(uploaded.height ? { height: uploaded.height } : {}),
          }),
        }).catch(() => undefined);
      }

      setUrl(finalUrl);
      toast.success(
        skipOptimize
          ? "Imagem recortada e enviada com sucesso."
          : "Imagem otimizada em WebP e enviada com sucesso.",
      );
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Não foi possível enviar a imagem.",
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError(null);

    if (!ACCEPTED_MIME_TYPES.has(file.type)) {
      setError("Formato não suportado. Use JPEG, PNG ou WebP.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const maxBytes = crop ? MAX_RAW_CROP_BYTES : MAX_SIZE_BYTES;
    if (file.size > maxBytes) {
      setError(
        crop
          ? "A imagem deve ter no máximo 12 MB."
          : "A imagem deve ter no máximo 5 MB.",
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (crop) {
      const previewUrl = URL.createObjectURL(file);
      setPendingCrop((prev) => {
        if (prev) URL.revokeObjectURL(prev.previewUrl);
        return { file, previewUrl };
      });
      return;
    }

    await uploadPreparedFile(file, false);
  }

  return (
    <div className="space-y-2">
      <Label htmlFor={id}>{label}</Label>

      <div className="flex flex-wrap items-center gap-2">
        {allowManualUrl ? (
          <Input
            id={id}
            name={name}
            type="text"
            value={currentUrl}
            onChange={(e) => {
              setError(null);
              setUrl(e.target.value);
            }}
            placeholder="https://res.cloudinary.com/..."
            className="min-h-11 flex-1 bg-[var(--color-branco)]"
          />
        ) : (
          <input id={id} type="hidden" name={name} value={currentUrl} />
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
          aria-label={`Enviar arquivo para ${label}`}
        />

        <Button
          type="button"
          variant="outline"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="min-h-11"
        >
          {uploading ? (
            <SpinnerGapIcon
              aria-hidden="true"
              weight="light"
              className="size-4 animate-spin"
            />
          ) : (
            <UploadSimpleIcon
              aria-hidden="true"
              weight="light"
              className="size-4"
            />
          )}
          {uploading ? "Enviando..." : "Enviar imagem"}
        </Button>

        {currentUrl && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Remover imagem"
            onClick={() => setUrl("")}
            className="min-h-11 min-w-11"
          >
            <TrashIcon aria-hidden="true" weight="light" className="size-4" />
          </Button>
        )}
      </div>

      <p className="text-xs text-[var(--color-tinta-suave)]">
        {resolvedHelperText}
      </p>

      {error && (
        <p
          role="alert"
          className="text-xs font-semibold text-[var(--color-alerta)]"
        >
          {error}
        </p>
      )}

      {currentUrl && currentUrl.startsWith("https://") && (
        <div className="flex items-center gap-3 rounded-[var(--radius-field)] border border-[var(--color-borda)] bg-[var(--color-pedra)] p-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={currentUrl}
            alt="Pré-visualização da imagem"
            className={
              crop
                ? "aspect-[16/9] h-16 w-auto rounded-none object-cover"
                : "size-16 rounded-none object-cover"
            }
          />
          <div className="flex items-center gap-1.5 text-xs text-[var(--color-tinta-suave)]">
            <ImageIcon aria-hidden="true" weight="light" className="size-4" />
            <span>Imagem vinculada</span>
          </div>
        </div>
      )}

      {crop && (
        <ImageCropDialog
          file={pendingCrop?.file ?? null}
          previewUrl={pendingCrop?.previewUrl ?? null}
          aspectRatio={crop.aspectRatio}
          outputWidth={crop.outputWidth}
          outputHeight={crop.outputHeight}
          onCancel={() => {
            closePendingCrop();
            if (fileInputRef.current) {
              fileInputRef.current.value = "";
            }
          }}
          onConfirm={(croppedFile) => {
            closePendingCrop();
            void uploadPreparedFile(croppedFile, true);
          }}
        />
      )}
    </div>
  );
}
