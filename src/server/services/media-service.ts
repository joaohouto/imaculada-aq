import { can, type PermissionUser } from "@/domain/permissions/can";
import { getEnv } from "@/lib/env";
import { ForbiddenError, NotFoundError, ValidationError } from "@/lib/errors";
import { withAudit } from "@/server/audit/audit-service";
import { createCloudinaryStorage } from "@/server/integrations/cloudinary/image-storage";
import { mediaRepository } from "@/server/repositories/media.repository";
import { userRepository } from "@/server/repositories/user.repository";
import {
  createMediaAssetSchema,
  type MediaAssetDto,
} from "@/server/schemas/media.schema";

export async function listMediaAssets(
  actor: PermissionUser | null | undefined,
): Promise<MediaAssetDto[]> {
  if (!can(actor, "read", { type: "media" })) {
    throw new ForbiddenError(
      "Você não tem permissão para gerenciar arquivos de mídia.",
    );
  }
  return mediaRepository.list(200);
}

export async function listMediaAssetsWithUploaders(
  actor: PermissionUser | null | undefined,
): Promise<{
  readonly assets: readonly MediaAssetDto[];
  readonly uploaderNames: Readonly<Record<string, string>>;
}> {
  if (!can(actor, "read", { type: "media" })) {
    throw new ForbiddenError(
      "Você não tem permissão para gerenciar arquivos de mídia.",
    );
  }
  const [assets, users] = await Promise.all([
    mediaRepository.list(200),
    userRepository.list(),
  ]);
  return {
    assets,
    uploaderNames: Object.fromEntries(users.map((u) => [u.id, u.name])),
  };
}

export async function registerMediaAsset(
  actor: PermissionUser | null | undefined,
  rawInput: unknown,
): Promise<MediaAssetDto> {
  if (!actor || actor.status !== "active") {
    throw new ForbiddenError(
      "É necessário estar autenticado para registrar imagens.",
    );
  }

  const parsed = createMediaAssetSchema.safeParse(rawInput);
  if (!parsed.success) {
    throw new ValidationError(
      parsed.error.issues[0]?.message ?? "Dados da imagem inválidos.",
    );
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "create",
      entityType: "media",
      getEntityId: (saved) => saved.id,
      getSummary: (saved) =>
        `Imagem enviada (${saved.folder}): ${saved.originalFilename ?? saved.publicId}.`,
    },
    () =>
      mediaRepository.create({
        ...parsed.data,
        uploadedBy: actor.id,
      }),
  );
}

export async function deleteMediaAsset(
  actor: PermissionUser | null | undefined,
  id: string,
): Promise<MediaAssetDto> {
  if (!actor || !can(actor, "archive", { type: "media" })) {
    throw new ForbiddenError("Você não tem permissão para excluir arquivos.");
  }

  const existing = await mediaRepository.findById(id);
  if (!existing) {
    throw new NotFoundError("Arquivo de mídia não encontrado.");
  }

  // Remove do Cloudinary (best-effort quando credenciais reais estão configuradas)
  try {
    const env = getEnv();
    if (
      env.CLOUDINARY_CLOUD_NAME &&
      env.CLOUDINARY_API_KEY &&
      env.CLOUDINARY_API_SECRET
    ) {
      const storage = createCloudinaryStorage({
        cloudName: env.CLOUDINARY_CLOUD_NAME,
        apiKey: env.CLOUDINARY_API_KEY,
        apiSecret: env.CLOUDINARY_API_SECRET,
      });
      await storage.destroyAsset(existing.publicId);
    }
  } catch {
    // Segue com a exclusão no banco para não travar o gerenciador se o ativo já foi removido externamente
  }

  return withAudit(
    {
      actorId: actor.id,
      action: "delete",
      entityType: "media",
      getEntityId: () => existing.id,
      getSummary: () =>
        `Arquivo de mídia excluído (${existing.folder}): ${existing.originalFilename ?? existing.publicId}.`,
    },
    async () => {
      await mediaRepository.deleteById(id);
      return existing;
    },
  );
}
