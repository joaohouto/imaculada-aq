import { connectDb, disconnectDb } from "../src/server/db/connect";
import { seedConfirmedEventSeries } from "../src/server/services/event-service";

async function main(): Promise<void> {
  await connectDb();
  const count = await seedConfirmedEventSeries();
  console.log(`Seed de agenda concluído: ${count} séries confirmadas.`);
  await disconnectDb();
}

main().catch((error) => {
  console.error("Erro ao executar seed de agenda:", error);
  process.exit(1);
});
