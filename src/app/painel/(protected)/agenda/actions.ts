"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  createEventOccurrence,
  createEventSeries,
  createNextYearOccurrence,
} from "@/server/services/event-service";

function revalidateAgendaPages(): void {
  revalidatePath("/");
  revalidatePath("/agenda");
  revalidatePath("/painel/agenda");
}

function redirectWithFeedback(params: { ok?: string; erro?: string }): never {
  const query = new URLSearchParams();
  if (params.ok) query.set("ok", params.ok);
  if (params.erro) query.set("erro", params.erro);
  redirect(`/painel/agenda?${query.toString()}`);
}

export async function createEventSeriesAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  const pastoralIdRaw = String(formData.get("pastoralId") ?? "").trim();
  const pastoralId =
    actor.role === "coordinator"
      ? pastoralIdRaw || actor.pastoralIds[0] || ""
      : pastoralIdRaw;

  try {
    await createEventSeries(actor, {
      name: String(formData.get("name") ?? ""),
      category: String(formData.get("category") ?? "parish"),
      description: String(formData.get("description") ?? ""),
      ...(pastoralId ? { pastoralId } : {}),
      typicalMonth: String(formData.get("typicalMonth") ?? ""),
      recurring: formData.get("recurring") === "on",
      active: true,
    });
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível criar a série de evento.";
    redirectWithFeedback({ erro: message });
  }

  revalidateAgendaPages();
  redirectWithFeedback({ ok: "Série de evento criada com sucesso." });
}

export async function createEventOccurrenceAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await createEventOccurrence(actor, {
      seriesId: String(formData.get("seriesId") ?? ""),
      year: Number(formData.get("year") ?? new Date().getFullYear()),
      startDate: String(formData.get("startDate") ?? ""),
      endDate: String(formData.get("endDate") ?? ""),
      startTime: String(formData.get("startTime") ?? ""),
      endTime: String(formData.get("endTime") ?? ""),
      location: String(formData.get("location") ?? ""),
      status: String(formData.get("status") ?? "to_confirm"),
      program: [],
    });
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível cadastrar a edição do evento.";
    redirectWithFeedback({ erro: message });
  }

  revalidateAgendaPages();
  redirectWithFeedback({ ok: "Edição do evento cadastrada com sucesso." });
}

export async function createNextYearOccurrenceAction(
  formData: FormData,
): Promise<void> {
  const actor = await requireAuth();
  await connectDb();

  const seriesId = String(formData.get("seriesId") ?? "");
  const fromYear = Number(formData.get("fromYear") ?? 0);

  try {
    await createNextYearOccurrence(actor, seriesId, fromYear);
  } catch (error: unknown) {
    const message =
      error instanceof AppError
        ? error.message
        : "Não foi possível criar a edição do próximo ano.";
    redirectWithFeedback({ erro: message });
  }

  revalidateAgendaPages();
  redirectWithFeedback({
    ok: `Edição de ${fromYear + 1} criada com status "a confirmar".`,
  });
}
