"use client";

import { CopyIcon, TrashIcon } from "@phosphor-icons/react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { MediaAssetDto } from "@/server/schemas/media.schema";
import type { FormActionState } from "@/ui/forms/form-feedback";
import { ToastActionForm } from "@/ui/forms/toast-action-form";

const FOLDER_LABELS: Record<MediaAssetDto["folder"], string> = {
  posts: "Notícias",
  albums: "Álbuns",
  institutional: "Institucional / Clero",
  links: "Links",
};

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function MediaManager({
  assets,
  uploaderNames,
  deleteAction,
}: {
  readonly assets: readonly MediaAssetDto[];
  readonly uploaderNames: Readonly<Record<string, string>>;
  readonly deleteAction: (
    prevState: FormActionState,
    formData: FormData,
  ) => Promise<FormActionState>;
}) {
  async function copyUrl(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("URL copiada para a área de transferência.");
    } catch {
      toast.error("Não foi possível copiar a URL.");
    }
  }

  if (assets.length === 0) {
    return (
      <Card>
        <CardContent className="py-10 text-center text-base text-[var(--color-tinta-suave)]">
          Nenhuma imagem enviada ainda. Os arquivos enviados em Notícias, Clero
          ou Linktree aparecerão aqui automaticamente.
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {assets.map((asset) => {
        const uploader = uploaderNames[asset.uploadedBy] ?? "Equipe";
        const dateLabel = new Intl.DateTimeFormat("pt-BR", {
          timeZone: "America/Campo_Grande",
          dateStyle: "short",
          timeStyle: "short",
        }).format(new Date(asset.createdAt));

        return (
          <Card key={asset.id} className="overflow-hidden">
            <div className="aspect-video w-full bg-[var(--color-pedra)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset.url}
                alt={asset.originalFilename ?? asset.publicId}
                loading="lazy"
                className="size-full object-cover"
              />
            </div>
            <CardContent className="space-y-3 pt-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="secondary">
                    {FOLDER_LABELS[asset.folder]}
                  </Badge>
                  <Badge variant="outline">
                    {formatBytes(asset.sizeBytes)}
                  </Badge>
                </div>
                <p
                  className="truncate text-sm font-semibold text-[var(--color-azul-profundo)]"
                  title={asset.originalFilename ?? asset.publicId}
                >
                  {asset.originalFilename ?? asset.publicId}
                </p>
                <p className="text-xs text-[var(--color-tinta-suave)]">
                  Por {uploader} · {dateLabel}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => copyUrl(asset.url)}
                >
                  <CopyIcon
                    aria-hidden="true"
                    weight="light"
                    className="size-4"
                  />
                  Copiar URL
                </Button>

                <ToastActionForm action={deleteAction}>
                  <input type="hidden" name="id" value={asset.id} />
                  <Button type="submit" variant="destructive" size="sm">
                    <TrashIcon
                      aria-hidden="true"
                      weight="light"
                      className="size-4"
                    />
                    Excluir
                  </Button>
                </ToastActionForm>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
