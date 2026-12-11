import { NextResponse } from "next/server";
import { connectDb } from "@/server/db/connect";
import { seedConfirmedSchedules } from "@/server/services/schedule-service";

/**
 * Endpoint exclusivo de testes E2E para popular horários confirmados no banco em memória.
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
  const result = await seedConfirmedSchedules();
  return NextResponse.json({ ok: true, ...result });
}
