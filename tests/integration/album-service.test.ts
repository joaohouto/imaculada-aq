import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { ForbiddenError, ValidationError } from "@/lib/errors";
import { listAuditLogs } from "@/server/audit/audit-service";
import { userRepository } from "@/server/repositories/user.repository";
import {
  archiveAlbum,
  createAlbum,
  listPublicAlbums,
} from "@/server/services/album-service";
import { makeActor, makeUserCreateData } from "../factories/user.factory";
import {
  clearMemoryDb,
  startMemoryDb,
  stopMemoryDb,
} from "../helpers/memory-db";

const PASTORAL_A = "507f1f77bcf86cd799439011";
const PASTORAL_B = "507f1f77bcf86cd799439022";

describe("album-service (E7-2 e UC14)", () => {
  beforeAll(async () => {
    await startMemoryDb();
  });

  beforeEach(async () => {
    await clearMemoryDb();
  });

  afterAll(async () => {
    await stopMemoryDb();
  });

  it("cadastra álbum válido com provider derivado, filtra por ano/texto e arquiva com auditoria", async () => {
    const admin = await userRepository.create(
      makeUserCreateData({ role: "admin", status: "active" }),
    );
    const pascom = await userRepository.create(
      makeUserCreateData({ role: "pascom", status: "active" }),
    );

    const album = await createAlbum(pascom, {
      title: "Novena da Padroeira — 1º Dia",
      date: "2026-11-29",
      driveUrl: "https://drive.google.com/drive/folders/novena2026",
      photographers: ["Pascom"],
      tags: ["novena", "padroeira"],
      containsMinors: true,
    });

    expect(album.provider).toBe("google_drive");
    expect(album.containsMinors).toBe(true);

    const byYear = await listPublicAlbums({ year: "2026", query: "novena" });
    expect(byYear.total).toBe(1);
    expect(byYear.availableYears).toEqual(["2026"]);

    await archiveAlbum(pascom, album.id);
    const afterArchive = await listPublicAlbums({ year: "2026" });
    expect(afterArchive.total).toBe(0);

    const logs = await listAuditLogs(admin, { entityType: "album" });
    expect(logs.total).toBe(2);
  });

  it("rejeita link inválido e bloqueia coordenador de outra pastoral", async () => {
    const pascom = makeActor({ role: "pascom", status: "active" });
    const coordA = makeActor({
      role: "coordinator",
      status: "active",
      pastoralIds: [PASTORAL_A],
    });
    const coordB = makeActor({
      role: "coordinator",
      status: "active",
      pastoralIds: [PASTORAL_B],
    });

    await expect(
      createAlbum(pascom, {
        title: "Link inválido",
        date: "2026-11-29",
        driveUrl: "https://evil.example.com/fotos",
      }),
    ).rejects.toThrowError(ValidationError);

    const albumA = await createAlbum(coordA, {
      title: "Álbum da Pastoral A",
      date: "2026-11-29",
      pastoralId: PASTORAL_A,
      driveUrl: "https://photos.app.goo.gl/abc123",
    });

    await expect(archiveAlbum(coordB, albumA.id)).rejects.toThrowError(
      ForbiddenError,
    );
  });
});
