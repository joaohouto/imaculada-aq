import { NextResponse } from "next/server";
import { connectDb } from "@/server/db/connect";
import { seedConfirmedEventSeries } from "@/server/services/event-service";
import { seedConfirmedSchedules } from "@/server/services/schedule-service";

/**
 * Endpoint exclusivo de testes E2E para popular horários e séries confirmadas no banco em memória.
 * Bloqueado em produção.
 */
export async function POST(): Promise<NextResponse> {
  if (
    process.env.NODE_ENV === "production" ||
    process.env.E2E_FAKE_AUTH !== "true"
  ) {
    return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  }

  await connectDb();
  const [schedules, eventSeriesCount] = await Promise.all([
    seedConfirmedSchedules(),
    seedConfirmedEventSeries(),
  ]);
  return NextResponse.json({ ok: true, ...schedules, eventSeriesCount });
}
