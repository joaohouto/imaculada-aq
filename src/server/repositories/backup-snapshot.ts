import {
  createCipheriv,
  createDecipheriv,
  randomBytes,
  scryptSync,
} from "node:crypto";
import { gunzipSync, gzipSync } from "node:zlib";
import mongoose from "mongoose";

const { EJSON } = mongoose.mongo.BSON;
type MongoDb = NonNullable<mongoose.Connection["db"]>;

const MAGIC_HEADER = Buffer.from("IMACULADA-BKP-V1");
const SALT_LEN = 16;
const IV_LEN = 12;
const AUTH_TAG_LEN = 16;
const KEY_LEN = 32;

export interface BackupSnapshot {
  readonly version: 1;
  readonly createdAt: string;
  readonly collections: Record<string, unknown[]>;
}

function deriveKey(passphrase: string, salt: Buffer): Buffer {
  if (passphrase.trim().length < 16) {
    throw new Error(
      "BACKUP_ENCRYPTION_KEY deve ter ao menos 16 caracteres para criptografia segura.",
    );
  }
  return scryptSync(passphrase, salt, KEY_LEN);
}

/**
 * Comprime (gzip) e criptografa (AES-256-GCM) um snapshot EJSON do MongoDB.
 */
export function encryptSnapshot(
  snapshot: BackupSnapshot,
  passphrase: string,
): Buffer {
  const ejsonText = EJSON.stringify(snapshot, { relaxed: false });
  const compressed = gzipSync(Buffer.from(ejsonText, "utf8"), { level: 9 });

  const salt = randomBytes(SALT_LEN);
  const iv = randomBytes(IV_LEN);
  const key = deriveKey(passphrase, salt);

  const cipher = createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(compressed), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return Buffer.concat([MAGIC_HEADER, salt, iv, authTag, encrypted]);
}

/**
 * Descriptografa (AES-256-GCM) e descomprime um snapshot EJSON do MongoDB.
 */
export function decryptSnapshot(
  payload: Buffer,
  passphrase: string,
): BackupSnapshot {
  const minLength = MAGIC_HEADER.length + SALT_LEN + IV_LEN + AUTH_TAG_LEN + 1;
  if (payload.length < minLength) {
    throw new Error("Arquivo de backup inválido ou truncado.");
  }

  const header = payload.subarray(0, MAGIC_HEADER.length);
  if (!header.equals(MAGIC_HEADER)) {
    throw new Error("Cabeçalho de backup não reconhecido.");
  }

  let offset = MAGIC_HEADER.length;
  const salt = payload.subarray(offset, offset + SALT_LEN);
  offset += SALT_LEN;
  const iv = payload.subarray(offset, offset + IV_LEN);
  offset += IV_LEN;
  const authTag = payload.subarray(offset, offset + AUTH_TAG_LEN);
  offset += AUTH_TAG_LEN;
  const ciphertext = payload.subarray(offset);

  const key = deriveKey(passphrase, salt);
  const decipher = createDecipheriv("aes-256-gcm", key, iv);
  decipher.setAuthTag(authTag);

  const compressed = Buffer.concat([
    decipher.update(ciphertext),
    decipher.final(),
  ]);
  const ejsonText = gunzipSync(compressed).toString("utf8");
  const parsed = EJSON.parse(ejsonText) as BackupSnapshot;

  if (parsed.version !== 1 || typeof parsed.collections !== "object") {
    throw new Error("Estrutura de snapshot inválida.");
  }
  return parsed;
}

/**
 * Exporta todas as coleções não-sistema do banco MongoDB.
 */
export async function exportDatabaseSnapshot(
  db: MongoDb,
  now: Date = new Date(),
): Promise<BackupSnapshot> {
  const collectionInfos = await db.listCollections().toArray();
  const collections: Record<string, unknown[]> = {};

  for (const info of collectionInfos) {
    if (info.name.startsWith("system.")) continue;
    const docs = await db.collection(info.name).find({}).toArray();
    collections[info.name] = docs;
  }

  return {
    version: 1,
    createdAt: now.toISOString(),
    collections,
  };
}

/**
 * Restaura todas as coleções de um snapshot em um banco MongoDB alvo,
 * limpando previamente as coleções presentes no snapshot.
 */
export async function restoreDatabaseSnapshot(
  db: MongoDb,
  snapshot: BackupSnapshot,
): Promise<Record<string, number>> {
  const restoredCounts: Record<string, number> = {};

  for (const [name, docs] of Object.entries(snapshot.collections)) {
    if (name.startsWith("system.")) continue;
    const col = db.collection(name);
    await col.deleteMany({});
    if (docs.length > 0) {
      await col.insertMany(docs as Record<string, unknown>[]);
    }
    restoredCounts[name] = docs.length;
  }

  return restoredCounts;
}
