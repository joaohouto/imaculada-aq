/**
 * Backup criptografado (AES-256-GCM + gzip + EJSON) do banco MongoDB.
 *
 * Uso:
 *   MONGODB_URI="mongodb+srv://..." BACKUP_ENCRYPTION_KEY="..." pnpm backup
 *   (opcional: BACKUP_OUTPUT_DIR="./backups")
 */
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import {
  encryptSnapshot,
  exportDatabaseSnapshot,
} from "../src/server/repositories/backup-snapshot";

async function main() {
  if (fs.existsSync(".env.local")) {
    process.loadEnvFile(".env.local");
  }

  const uri = process.env.MONGODB_BACKUP_URI ?? process.env.MONGODB_URI;
  const passphrase = process.env.BACKUP_ENCRYPTION_KEY;
  const outDir = path.resolve(
    process.cwd(),
    process.env.BACKUP_OUTPUT_DIR ?? "backups",
  );

  if (!uri) {
    console.error("Defina MONGODB_BACKUP_URI ou MONGODB_URI para o backup.");
    process.exit(1);
  }
  if (!passphrase) {
    console.error(
      "Defina BACKUP_ENCRYPTION_KEY (>= 16 caracteres) para criptografar o backup.",
    );
    process.exit(1);
  }

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  try {
    const db = mongoose.connection.db;
    if (!db) throw new Error("Conexão MongoDB sem referência ao banco.");

    const now = new Date();
    const snapshot = await exportDatabaseSnapshot(db, now);
    const encrypted = encryptSnapshot(snapshot, passphrase);

    fs.mkdirSync(outDir, { recursive: true });
    const stamp = now.toISOString().replace(/[:.]/g, "-");
    const outPath = path.join(outDir, `imaculada-backup-${stamp}.enc`);
    fs.writeFileSync(outPath, encrypted);

    const summary = Object.entries(snapshot.collections)
      .map(([name, docs]) => `${name}: ${docs.length}`)
      .join(", ");

    console.log(`Backup criptografado salvo em: ${outPath}`);
    console.log(
      `Tamanho: ${(encrypted.length / 1024).toFixed(1)} KB | Coleções: ${summary || "(vazio)"}`,
    );
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error("Erro no backup:", err);
  process.exit(1);
});
