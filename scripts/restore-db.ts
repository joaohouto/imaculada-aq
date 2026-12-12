/**
 * Restauração de backup criptografado (AES-256-GCM + gzip + EJSON).
 *
 * Uso:
 *   MONGODB_URI="mongodb+srv://..." BACKUP_ENCRYPTION_KEY="..." \
 *     pnpm restore backups/imaculada-backup-XXXX.enc --confirm-restore
 */
import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";
import {
  decryptSnapshot,
  restoreDatabaseSnapshot,
} from "../src/server/repositories/backup-snapshot";

async function main() {
  if (fs.existsSync(".env.local")) {
    process.loadEnvFile(".env.local");
  }

  const args = process.argv.slice(2);
  const fileArg = args.find((a) => !a.startsWith("--"));
  const confirmed = args.includes("--confirm-restore");

  if (!fileArg) {
    console.error(
      "Informe o arquivo .enc. Ex.: pnpm restore backups/arquivo.enc --confirm-restore",
    );
    process.exit(1);
  }

  if (!confirmed) {
    console.error(
      "Operação destrutiva nas coleções alvo. Passe --confirm-restore para prosseguir.",
    );
    process.exit(1);
  }

  const uri = process.env.MONGODB_URI;
  const passphrase = process.env.BACKUP_ENCRYPTION_KEY;

  if (!uri) {
    console.error("Defina MONGODB_URI do banco de destino.");
    process.exit(1);
  }
  if (!passphrase) {
    console.error("Defina BACKUP_ENCRYPTION_KEY para descriptografar.");
    process.exit(1);
  }

  const absPath = path.resolve(process.cwd(), fileArg);
  const payload = fs.readFileSync(absPath);
  const snapshot = decryptSnapshot(payload, passphrase);

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
  try {
    const db = mongoose.connection.db;
    if (!db) throw new Error("Conexão MongoDB sem referência ao banco.");

    const counts = await restoreDatabaseSnapshot(db, snapshot);
    console.log(
      `Restauração concluída (snapshot de ${snapshot.createdAt}):`,
      counts,
    );
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((err) => {
  console.error("Erro na restauração:", err);
  process.exit(1);
});
