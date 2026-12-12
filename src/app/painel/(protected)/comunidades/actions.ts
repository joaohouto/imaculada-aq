"use server";

import { revalidatePath } from "next/cache";
import { extractCoordinatesFromGoogleMapsUrl } from "@/domain/validation/google-maps";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  archiveCommunity,
  deleteCommunity,
  restoreCommunity,
  updateCommunity,
  upsertCommunity,
} from "@/server/services/community-service";
import type { FormActionState } from "@/ui/forms/form-feedback";

function parseGeo(formData: FormData) {
  const latRaw = String(formData.get("geoLat") ?? "").trim();
  const lngRaw = String(formData.get("geoLng") ?? "").trim();
  if (latRaw && lngRaw) {
    const lat = Number(latRaw);
    const lng = Number(lngRaw);
    if (Number.isFinite(lat) && Number.isFinite(lng)) {
      return { lat, lng };
    }
  }
  const mapsUrl = String(formData.get("mapsUrl") ?? "").trim();
  if (mapsUrl) {
    const extracted = extractCoordinatesFromGoogleMapsUrl(mapsUrl);
    if (extracted) return extracted;
  }
  return undefined;
}

export async function saveCommunityAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  const geo = parseGeo(formData);
  try {
    await upsertCommunity(actor, {
      name: String(formData.get("name") ?? ""),
      address: String(formData.get("address") ?? ""),
      ...(geo ? { geo } : {}),
      phone: String(formData.get("phone") ?? ""),
      photoUrl: String(formData.get("photoUrl") ?? ""),
      notes: String(formData.get("notes") ?? ""),
      active: true,
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível salvar a comunidade.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/comunidades");
  revalidatePath("/painel/comunidades");
  return { ok: "Comunidade salva com sucesso.", submittedAt: Date.now() };
}

export async function updateCommunityAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  const id = String(formData.get("id") ?? "");
  const geo = parseGeo(formData);
  try {
    await updateCommunity(actor, id, {
      name: String(formData.get("name") ?? ""),
      address: String(formData.get("address") ?? ""),
      ...(geo ? { geo } : {}),
      phone: String(formData.get("phone") ?? ""),
      photoUrl: String(formData.get("photoUrl") ?? ""),
      notes: String(formData.get("notes") ?? ""),
      active: formData.get("active") !== "false",
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível atualizar a comunidade.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/comunidades");
  revalidatePath("/painel/comunidades");
  return { ok: "Comunidade atualizada com sucesso.", submittedAt: Date.now() };
}

export async function archiveCommunityAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await archiveCommunity(actor, String(formData.get("id") ?? ""));
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível arquivar a comunidade.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/comunidades");
  revalidatePath("/painel/comunidades");
  return { ok: "Comunidade arquivada.", submittedAt: Date.now() };
}

export async function restoreCommunityAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await restoreCommunity(actor, String(formData.get("id") ?? ""));
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível restaurar a comunidade.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/comunidades");
  revalidatePath("/painel/comunidades");
  return { ok: "Comunidade restaurada.", submittedAt: Date.now() };
}

export async function deleteCommunityAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await deleteCommunity(actor, String(formData.get("id") ?? ""));
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível excluir a comunidade.",
      submittedAt: Date.now(),
    };
  }

  revalidatePath("/comunidades");
  revalidatePath("/painel/comunidades");
  return {
    ok: "Comunidade excluída definitivamente.",
    submittedAt: Date.now(),
  };
}
