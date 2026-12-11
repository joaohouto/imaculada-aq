import { NextResponse, type NextRequest } from "next/server";
import { AppError } from "@/lib/errors";
import { getSessionUser } from "@/server/auth/session";
import { connectDb } from "@/server/db/connect";
import { registerMediaAsset } from "@/server/services/media-service";

export async function POST(request: NextRequest): Promise<NextResponse> {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "É necessário entrar para registrar imagens." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo inválido." }, { status: 400 });
  }

  try {
    await connectDb();
    const asset = await registerMediaAsset(user, body);
    return NextResponse.json(asset, { status: 201 });
  } catch (error: unknown) {
    if (error instanceof AppError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode },
      );
    }
    return NextResponse.json(
      { error: "Não foi possível registrar o arquivo de mídia." },
      { status: 500 },
    );
  }
}
