"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import { updateSiteSettings } from "@/server/services/site-settings-service";

function parseOptionalNumber(
  raw: FormDataEntryValue | null,
): number | undefined {
  if (typeof raw !== "string" || raw.trim() === "") {
    return undefined;
  }
  const value = Number(raw);
  return Number.isFinite(value) ? value : undefined;
}

function redirectWithFeedback(params: { ok?: string; erro?: string }): never {
  const query = new URLSearchParams();
  if (params.ok) query.set("ok", params.ok);
  if (params.erro) query.set("erro", params.erro);
  redirect(`/painel/configuracoes?${query.toString()}`);
}

export async function updateSiteSettingsAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  const aliasesRaw = String(formData.get("aliases") ?? "");
  const aliases = aliasesRaw
    .split(",")
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  const lat = parseOptionalNumber(formData.get("geoLat"));
  const lng = parseOptionalNumber(formData.get("geoLng"));
  const geo = lat !== undefined && lng !== undefined ? { lat, lng } : undefined;

  const minutesBefore =
    parseOptionalNumber(formData.get("minutesBefore")) ?? 15;
  const minutesAfter = parseOptionalNumber(formData.get("minutesAfter")) ?? 90;

  try {
    await updateSiteSettings(actor, {
      officialName: String(formData.get("officialName") ?? ""),
      aliases,
      address: String(formData.get("address") ?? ""),
      ...(geo ? { geo } : {}),
      phone: String(formData.get("phone") ?? ""),
      whatsappUrl: String(formData.get("whatsappUrl") ?? ""),
      email: String(formData.get("email") ?? ""),
      socials: {
        instagram: String(formData.get("instagram") ?? ""),
        facebook: String(formData.get("facebook") ?? ""),
        youtube: String(formData.get("youtube") ?? ""),
      },
      youtubeChannelId: String(formData.get("youtubeChannelId") ?? ""),
      livestream: {
        minutesBefore,
        minutesAfter,
      },
      imagePolicyVersion: String(formData.get("imagePolicyVersion") ?? "1.0"),
      defaultOgImagePublicId:
        String(formData.get("defaultOgImagePublicId") ?? "").trim() ||
        undefined,
    });
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível salvar as configurações do site.";
    redirectWithFeedback({ erro: message });
  }

  revalidatePath("/");
  revalidatePath("/contato");
  revalidatePath("/a-paroquia/matriz");
  revalidatePath("/painel/configuracoes");

  redirectWithFeedback({ ok: "Configurações do site salvas com sucesso." });
}
