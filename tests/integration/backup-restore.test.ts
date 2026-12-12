import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import {
  decryptSnapshot,
  encryptSnapshot,
  exportDatabaseSnapshot,
  restoreDatabaseSnapshot,
} from "@/server/repositories/backup-snapshot";

const { ObjectId } = mongoose.mongo;

describe("E10-4 · Backup criptografado e teste de restauração", () => {
  let mongo: MongoMemoryServer;
  let conn: mongoose.Connection;

  beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    conn = await mongoose.createConnection(mongo.getUri()).asPromise();
  });

  afterAll(async () => {
    await conn.close();
    await mongo.stop();
  });

  it("exporta, criptografa (AES-256-GCM), limpa o banco, restaura e valida contagens e tipos BSON", async () => {
    const db = conn.db;
    if (!db) throw new Error("DB não inicializado");

    const userId = new ObjectId();
    const publishedAt = new Date("2026-12-08T19:30:00.000Z");

    await db.collection("users").insertOne({
      _id: userId,
      name: "Admin Teste",
      email: "admin@paroquia.org.br",
      role: "admin",
      status: "active",
    });

    await db.collection("posts").insertOne({
      _id: new ObjectId(),
      title: "Festa da Padroeira",
      slug: "festa-da-padroeira",
      status: "published",
      publishedAt,
      authorId: userId,
    });

    const passphrase = "chave-de-teste-super-segura-paroquia-2026!";
    const snapshot = await exportDatabaseSnapshot(db);
    expect(snapshot.collections.users).toHaveLength(1);
    expect(snapshot.collections.posts).toHaveLength(1);

    const encrypted = encryptSnapshot(snapshot, passphrase);
    expect(encrypted.toString("utf8")).not.toContain("admin@paroquia.org.br");
    expect(encrypted.toString("utf8")).not.toContain("Festa da Padroeira");

    // Rejeita descriptografia com chave incorreta
    expect(() =>
      decryptSnapshot(encrypted, "chave-errada-mas-com-tamanho-valido!"),
    ).toThrow();

    // Limpa o banco simulando perda total
    await db.collection("users").deleteMany({});
    await db.collection("posts").deleteMany({});
    expect(await db.collection("users").countDocuments()).toBe(0);
    expect(await db.collection("posts").countDocuments()).toBe(0);

    // Restaura a partir do arquivo criptografado
    const decrypted = decryptSnapshot(encrypted, passphrase);
    const counts = await restoreDatabaseSnapshot(db, decrypted);

    expect(counts.users).toBe(1);
    expect(counts.posts).toBe(1);

    const restoredPost = await db
      .collection("posts")
      .findOne({ slug: "festa-da-padroeira" });
    expect(restoredPost).not.toBeNull();
    expect(restoredPost?.publishedAt).toBeInstanceOf(Date);
    expect((restoredPost?.publishedAt as Date).toISOString()).toBe(
      publishedAt.toISOString(),
    );
    expect(String(restoredPost?.authorId)).toBe(String(userId));
  });
});
