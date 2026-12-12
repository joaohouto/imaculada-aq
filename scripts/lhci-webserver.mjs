import { spawn } from "node:child_process";
import { MongoMemoryServer } from "mongodb-memory-server";

const port = process.env.PORT ?? "3200";

async function main() {
  let memoryServer = null;
  let mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    memoryServer = await MongoMemoryServer.create();
    mongoUri = memoryServer.getUri();
  }

  const child = spawn("pnpm", ["exec", "next", "start", "-p", String(port)], {
    stdio: "inherit",
    env: {
      ...process.env,
      NODE_ENV: "production",
      MONGODB_URI: mongoUri,
      AUTH_SECRET:
        process.env.AUTH_SECRET ??
        "lhci-production-secret-key-at-least-32-chars!!",
      GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ?? "lhci-google-client-id",
      GOOGLE_CLIENT_SECRET:
        process.env.GOOGLE_CLIENT_SECRET ?? "lhci-google-client-secret",
      ADMIN_EMAILS: process.env.ADMIN_EMAILS ?? "admin@paroquia.org.br",
      NEXT_PUBLIC_SITE_URL:
        process.env.NEXT_PUBLIC_SITE_URL ?? `http://127.0.0.1:${port}`,
      CLOUDINARY_CLOUD_NAME:
        process.env.CLOUDINARY_CLOUD_NAME ?? "lhci-cloudinary",
      CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY ?? "lhci-key",
      CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET ?? "lhci-secret",
    },
  });

  const shutdown = async () => {
    child.kill("SIGTERM");
    if (memoryServer) {
      await memoryServer.stop();
    }
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
  child.on("exit", async (code) => {
    if (memoryServer) {
      await memoryServer.stop();
    }
    process.exit(code ?? 0);
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
