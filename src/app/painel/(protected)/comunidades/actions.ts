"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  updateCommunity,
  upsertCommunity,
} from "@/server/services/community-service";
import type { FormActionState } from "@/ui/forms/form-feedback";

function parseGeo(formData: FormData) {
  const latRaw = String(formData.get("geoLat") ?? "").trim();
  const lngRaw = String(formData.get("geoLng") ?? "").trim();
  if (!latRaw || !lngRaw) return undefined;
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return undefined;
  return { lat, lng };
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
      active: true,
    });
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível atualizar a comunidade.",
    };
  }

  revalidatePath("/comunidades");
  revalidatePath("/painel/comunidades");
  return { ok: "Comunidade atualizada com sucesso.", submittedAt: Date.now() };
}
