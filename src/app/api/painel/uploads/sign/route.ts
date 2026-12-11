import { NextResponse, type NextRequest } from "next/server";
import { getEnv } from "@/lib/env";
import { getSessionUser } from "@/server/auth/session";
import {
  createCloudinaryStorage,
  uploadSignRequestSchema,
} from "@/server/integrations/cloudinary/image-storage";

export async function POST(request: NextRequest): Promise<NextResponse> {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "É necessário entrar para enviar imagens." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Corpo inválido." }, { status: 400 });
  }

  const parsed = uploadSignRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Parâmetros de upload de imagem inválidos.",
      },
      { status: 400 },
    );
  }

  const env = getEnv();
  const storage = createCloudinaryStorage({
    cloudName: env.CLOUDINARY_CLOUD_NAME,
    apiKey: env.CLOUDINARY_API_KEY,
    apiSecret: env.CLOUDINARY_API_SECRET,
  });

  return NextResponse.json(storage.signUpload(parsed.data));
}
