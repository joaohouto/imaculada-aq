export const ALLOWED_ALBUM_HOSTS = [
  "drive.google.com",
  "photos.google.com",
  "photos.app.goo.gl",
  "1drv.ms",
  "onedrive.live.com",
] as const;

export type AlbumProvider = "google_drive" | "google_photos" | "onedrive";

export const MAX_ALBUM_URL_LENGTH = 2048;

export type AlbumUrlValidationResult =
  | {
      readonly ok: true;
      readonly normalizedUrl: string;
      readonly provider: AlbumProvider;
    }
  | {
      readonly ok: false;
      readonly error: string;
    };

function deriveProvider(hostname: string): AlbumProvider | null {
  if (hostname === "drive.google.com") return "google_drive";
  if (hostname === "photos.google.com" || hostname === "photos.app.goo.gl") {
    return "google_photos";
  }
  if (hostname === "1drv.ms" || hostname === "onedrive.live.com") {
    return "onedrive";
  }
  return null;
}

/**
 * Valida e normaliza URL externa de álbum de fotos (docs/03 e docs/05).
 * Função pura: o servidor NUNCA faz requisição HTTP ao link (prevenção de SSRF).
 */
export function validateAlbumUrl(rawUrl: string): AlbumUrlValidationResult {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, error: "Informe o link do álbum de fotos." };
  }

  if (trimmed.length > MAX_ALBUM_URL_LENGTH) {
    return { ok: false, error: "O link do álbum é muito longo." };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: "Link do álbum inválido." };
  }

  if (parsed.protocol !== "https:") {
    return {
      ok: false,
      error: "O link do álbum deve usar HTTPS (https://).",
    };
  }

  if (parsed.username !== "" || parsed.password !== "") {
    return {
      ok: false,
      error: "O link do álbum não pode conter usuário ou senha.",
    };
  }

  const hostname = parsed.hostname.toLowerCase();
  const provider = deriveProvider(hostname);
  if (!provider) {
    return {
      ok: false,
      error:
        "Domínio não permitido. Use Google Drive, Google Fotos ou OneDrive.",
    };
  }

  // Normaliza protocolo e hostname em minúsculas preservando caminho/query
  parsed.hostname = hostname;
  return {
    ok: true,
    normalizedUrl: parsed.toString(),
    provider,
  };
}
