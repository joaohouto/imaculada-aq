"use server";

import { revalidatePath } from "next/cache";
import { AppError } from "@/lib/errors";
import { requireAuth } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import {
  createEventOccurrence,
  createEventSeries,
  createNextYearOccurrence,
  deleteEventOccurrence,
  deleteEventSeries,
  setEventOccurrenceStatus,
  setEventSeriesActive,
} from "@/server/services/event-service";
import type { FormActionState } from "@/ui/forms/form-feedback";

function revalidateAgendaPages(): void {
  revalidatePath("/");
  revalidatePath("/calendario");
  revalidatePath("/agenda");
  revalidatePath("/painel/agenda");
}

export async function createEventSeriesAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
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
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível criar a série de evento.",
      submittedAt: Date.now(),
    };
  }

  revalidateAgendaPages();
  return { ok: "Série de evento criada com sucesso.", submittedAt: Date.now() };
}

export async function createEventOccurrenceAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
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
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível cadastrar a edição do evento.",
      submittedAt: Date.now(),
    };
  }

  revalidateAgendaPages();
  return {
    ok: "Edição do evento cadastrada com sucesso.",
    submittedAt: Date.now(),
  };
}

export async function createNextYearOccurrenceAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  const seriesId = String(formData.get("seriesId") ?? "");
  const fromYear = Number(formData.get("fromYear") ?? 0);

  try {
    await createNextYearOccurrence(actor, seriesId, fromYear);
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível criar a edição do próximo ano.",
      submittedAt: Date.now(),
    };
  }

  revalidateAgendaPages();
  return {
    ok: `Edição de ${fromYear + 1} criada com status "a confirmar".`,
    submittedAt: Date.now(),
  };
}

export async function setEventSeriesActiveAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();
  const seriesId = String(formData.get("seriesId") ?? "");
  const active = String(formData.get("active") ?? "") === "true";

  try {
    await setEventSeriesActive(actor, seriesId, active);
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível alterar o estado da série.",
      submittedAt: Date.now(),
    };
  }

  revalidateAgendaPages();
  return {
    ok: active ? "Série restaurada." : "Série arquivada.",
    submittedAt: Date.now(),
  };
}

export async function deleteEventSeriesAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await deleteEventSeries(actor, String(formData.get("seriesId") ?? ""));
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível excluir a série.",
      submittedAt: Date.now(),
    };
  }

  revalidateAgendaPages();
  return { ok: "Série excluída definitivamente.", submittedAt: Date.now() };
}

export async function setEventOccurrenceStatusAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();
  const occurrenceId = String(formData.get("occurrenceId") ?? "");
  const status = String(formData.get("status") ?? "cancelled") as
    "confirmed" | "to_confirm" | "cancelled";

  try {
    await setEventOccurrenceStatus(actor, occurrenceId, status);
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível alterar o estado da edição.",
      submittedAt: Date.now(),
    };
  }

  revalidateAgendaPages();
  return {
    ok: status === "cancelled" ? "Edição cancelada." : "Edição restaurada.",
    submittedAt: Date.now(),
  };
}

export async function deleteEventOccurrenceAction(
  _prevState: FormActionState,
  formData: FormData,
): Promise<FormActionState> {
  const actor = await requireAuth();
  await connectDb();

  try {
    await deleteEventOccurrence(
      actor,
      String(formData.get("occurrenceId") ?? ""),
    );
  } catch (error: unknown) {
    return {
      error:
        error instanceof AppError
          ? error.message
          : "Não foi possível excluir a edição.",
      submittedAt: Date.now(),
    };
  }

  revalidateAgendaPages();
  return { ok: "Edição excluída definitivamente.", submittedAt: Date.now() };
}
