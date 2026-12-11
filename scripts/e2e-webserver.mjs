import { spawn } from "node:child_process";
import { MongoMemoryServer } from "mongodb-memory-server";

const port = process.env.PORT ?? "3000";

async function main() {
  let memoryServer = null;
  let mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    memoryServer = await MongoMemoryServer.create();
    mongoUri = memoryServer.getUri();
  }

  const child = spawn("pnpm", ["exec", "next", "dev", "-p", String(port)], {
    stdio: "inherit",
    env: {
      ...process.env,
      NODE_ENV: "development",
      NEXT_DIST_DIR: ".next-e2e",
      MONGODB_URI: mongoUri,
      AUTH_SECRET:
        process.env.AUTH_SECRET ?? "e2e-test-secret-key-at-least-32-chars!!",
      GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID ?? "e2e-google-client-id",
      GOOGLE_CLIENT_SECRET:
        process.env.GOOGLE_CLIENT_SECRET ?? "e2e-google-client-secret",
      ADMIN_EMAILS: process.env.ADMIN_EMAILS ?? "admin.e2e@paroquia.org.br",
      NEXT_PUBLIC_SITE_URL:
        process.env.NEXT_PUBLIC_SITE_URL ?? `http://127.0.0.1:${port}`,
      CLOUDINARY_CLOUD_NAME:
        process.env.CLOUDINARY_CLOUD_NAME ?? "e2e-cloudinary",
      CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY ?? "e2e-key",
      CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET ?? "e2e-secret",
      E2E_FAKE_AUTH: "true",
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

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
