import { describe, expect, it } from "vitest";
import {
  MAX_ALBUM_URL_LENGTH,
  validateAlbumUrl,
} from "@/domain/drive-url/validate-album-url";

describe("validateAlbumUrl (docs/03 e docs/05)", () => {
  it("aceita todos os domínios permitidos em HTTPS e normaliza maiúsculas e espaços", () => {
    const drive = validateAlbumUrl(
      "  HTTPS://DRIVE.GOOGLE.COM/drive/folders/abc123  ",
    );
    expect(drive).toEqual({
      ok: true,
      normalizedUrl: "https://drive.google.com/drive/folders/abc123",
      provider: "google_drive",
    });

    const photos = validateAlbumUrl("https://photos.app.goo.gl/xyz789");
    expect(photos.ok).toBe(true);
    if (photos.ok) expect(photos.provider).toBe("google_photos");

    const oneDrive = validateAlbumUrl("https://1drv.ms/f/s!abc123");
    expect(oneDrive.ok).toBe(true);
    if (oneDrive.ok) expect(oneDrive.provider).toBe("onedrive");
  });

  it("rejeita http://, domínios fora da lista, subdomínio enganoso, credenciais, javascript:, data:, vazia e gigante", () => {
    const invalidUrls = [
      "",
      "   ",
      "http://drive.google.com/drive/folders/abc",
      "https://dropbox.com/sh/abc",
      "https://drive.google.com.evil.com/folders/abc",
      "https://evil-drive.google.com/folders/abc",
      "https://user:pass@drive.google.com/drive/folders/abc",
      "javascript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      `https://drive.google.com/${"a".repeat(MAX_ALBUM_URL_LENGTH)}`,
    ];

    for (const url of invalidUrls) {
      expect(validateAlbumUrl(url).ok, `Deveria rejeitar: ${url}`).toBe(false);
    }
  });
});
