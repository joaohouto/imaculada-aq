import { NextResponse, type NextRequest } from "next/server";
import {
  authenticateGoogleProfile,
  googleProfileSchema,
} from "@/server/auth/authenticate";
import { setSessionCookie } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";

function isFakeAuthEnabled(): boolean {
  if (process.env.NODE_ENV === "production") {
    return false;
  }
  return process.env.E2E_FAKE_AUTH === "true";
}

function getAdminEmailsFromProcess(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((item) => item.trim().toLowerCase())
    .filter((item) => item.length > 0);
}

/**
 * Provedor de autenticação simulado exclusivo para testes E2E (ADR-0004).
 * Nunca ativável em produção.
 */
export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!isFakeAuthEnabled()) {
    return NextResponse.json({ error: "Não encontrado." }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo inválido." }, { status: 400 });
  }

  const parsed = googleProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Perfil simulado inválido." },
      { status: 400 },
    );
  }

  await connectDb();
  const result = await authenticateGoogleProfile(parsed.data, {
    adminEmails: getAdminEmailsFromProcess(),
  });

  if (!result.ok) {
    return NextResponse.json(
      { error: "Acesso não autorizado.", reason: result.reason },
      { status: 403 },
    );
  }

  await setSessionCookie(result.user.id);
  return NextResponse.json({
    ok: true,
    user: {
      id: result.user.id,
      email: result.user.email,
      role: result.user.role,
      status: result.user.status,
    },
  });
}
