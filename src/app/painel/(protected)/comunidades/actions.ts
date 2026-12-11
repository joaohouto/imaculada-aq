"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import { upsertCommunity } from "@/server/services/community-service";

export async function saveCommunityAction(formData: FormData): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  const latRaw = String(formData.get("geoLat") ?? "").trim();
  const lngRaw = String(formData.get("geoLng") ?? "").trim();
  const geo =
    latRaw &&
    lngRaw &&
    Number.isFinite(Number(latRaw)) &&
    Number.isFinite(Number(lngRaw))
      ? { lat: Number(latRaw), lng: Number(lngRaw) }
      : undefined;

  try {
    await upsertCommunity(actor, {
      name: String(formData.get("name") ?? ""),
      address: String(formData.get("address") ?? ""),
      ...(geo ? { geo } : {}),
      phone: String(formData.get("phone") ?? "").trim() || undefined,
      notes: String(formData.get("notes") ?? "").trim() || undefined,
      active: true,
    });
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível salvar a comunidade.";
    redirect(`/painel/comunidades?erro=${encodeURIComponent(message)}`);
  }

  revalidatePath("/comunidades");
  revalidatePath("/horarios");
  revalidatePath("/painel/comunidades");
  redirect(
    `/painel/comunidades?ok=${encodeURIComponent("Comunidade salva com sucesso.")}`,
  );
}
