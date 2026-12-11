"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  createScheduleEntry,
  createScheduleException,
  setScheduleEntryActive,
  setScheduleExceptionActive,
  updateScheduleEntry,
} from "@/server/services/schedule-service";
import type { FormActionState } from "@/ui/forms/form-feedback";

function revalidateSchedulePages(): void {
  revalidatePath("/");
  revalidatePath("/horarios");
  revalidatePath("/a-paroquia/matriz");
  revalidatePath("/painel/horarios");
}

function redirectWithFeedback(params: { ok?: string; erro?: string }): never {
  const query = new URLSearchParams();
  if (params.ok) query.set("ok", params.ok);
  if (params.erro) query.set("erro", params.erro);
  redirect(`/painel/horarios?${query.toString()}`);
}

function parseEntryFormData(formData: FormData) {
  const start = String(formData.get("slotStart") ?? "").trim();
  const end = String(formData.get("slotEnd") ?? "").trim();
  const label = String(formData.get("slotLabel") ?? "").trim();
  const broadcastPlanned = formData.get("broadcastPlanned") === "on";
  const adorationTag = formData.get("adorationAfterCommunion") === "on";

  return {
    type: String(formData.get("type") ?? ""),
    weekday: Number(formData.get("weekday") ?? 0),
    communityId: String(formData.get("communityId") ?? ""),
    slots: [
      {
        start,
        ...(end ? { end } : {}),
        ...(label ? { label } : {}),
        broadcastPlanned,
      },
    ],
    tags: adorationTag ? ["adoration_after_communion"] : [],
    locationNote: String(formData.get("locationNote") ?? ""),
    note: String(formData.get("note") ?? ""),
    active: String(formData.get("active") ?? "true") === "true",
  };
}

export async function createScheduleEntryAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await createScheduleEntry(actor, parseEntryFormData(formData));
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível salvar o horário.",
    };
  }

  revalidateSchedulePages();
  return { ok: "Horário regular salvo com sucesso.", submittedAt: Date.now() };
}

export async function updateScheduleEntryAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  const id = String(formData.get("id") ?? "");
  try {
    await updateScheduleEntry(actor, id, parseEntryFormData(formData));
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível atualizar o horário.",
    };
  }

  revalidateSchedulePages();
  return {
    ok: "Horário regular atualizado com sucesso.",
    submittedAt: Date.now(),
  };
}

export async function toggleScheduleEntryAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  const id = String(formData.get("id") ?? "");
  const active = String(formData.get("active") ?? "") === "true";

  try {
    await setScheduleEntryActive(actor, id, active);
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível alterar o horário.";
    redirectWithFeedback({ erro: message });
  }

  revalidateSchedulePages();
  redirectWithFeedback({
    ok: active ? "Horário reativado." : "Horário arquivado.",
  });
}

export async function createScheduleExceptionAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  const mode = String(formData.get("mode") ?? "");
  const scopeType = String(formData.get("scopeType") ?? "").trim();
  const scopeCommunityId = String(
    formData.get("scopeCommunityId") ?? "",
  ).trim();
  const itemStart = String(formData.get("itemStart") ?? "").trim();
  const itemEnd = String(formData.get("itemEnd") ?? "").trim();
  const itemLabel = String(formData.get("itemLabel") ?? "").trim();
  const itemBroadcast = formData.get("itemBroadcast") === "on";

  const items =
    mode === "cancel"
      ? []
      : [
          {
            type: scopeType || "mass",
            ...(scopeCommunityId ? { communityId: scopeCommunityId } : {}),
            weekdays: [],
            slots: [
              {
                start: itemStart,
                ...(itemEnd ? { end: itemEnd } : {}),
                ...(itemLabel ? { label: itemLabel } : {}),
                broadcastPlanned: itemBroadcast,
              },
            ],
            tags: [],
          },
        ];

  try {
    await createScheduleException(actor, {
      title: String(formData.get("title") ?? ""),
      startDate: String(formData.get("startDate") ?? ""),
      endDate: String(formData.get("endDate") ?? ""),
      mode,
      scope: {
        types: scopeType ? [scopeType] : [],
        ...(scopeCommunityId ? { communityId: scopeCommunityId } : {}),
      },
      items,
      note: String(formData.get("note") ?? ""),
      active: true,
    });
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível publicar a exceção.";
    redirectWithFeedback({ erro: message });
  }

  revalidateSchedulePages();
  redirectWithFeedback({ ok: "Exceção de horário publicada com sucesso." });
}

export async function toggleScheduleExceptionAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  const id = String(formData.get("id") ?? "");
  const active = String(formData.get("active") ?? "") === "true";

  try {
    await setScheduleExceptionActive(actor, id, active);
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível alterar a exceção.";
    redirectWithFeedback({ erro: message });
  }

  revalidateSchedulePages();
  redirectWithFeedback({
    ok: active ? "Exceção reativada." : "Exceção arquivada.",
  });
}
