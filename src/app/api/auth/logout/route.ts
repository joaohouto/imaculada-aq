import { NextResponse, type NextRequest } from "next/server";
import { clearSessionCookie } from "@/server/auth/session";

export async function POST(request: NextRequest): Promise<NextResponse> {
  await clearSessionCookie();

  const accept = request.headers.get("accept") ?? "";
  if (accept.includes("application/json")) {
    return NextResponse.json({ ok: true });
  }

  return NextResponse.redirect(new URL("/painel/entrar", request.url), {
    status: 303,
  });
}
