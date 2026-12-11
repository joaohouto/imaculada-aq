import { connectDb, disconnectDb } from "../src/server/db/connect";
import { seedConfirmedSchedules } from "../src/server/services/schedule-service";

async function main(): Promise<void> {
  await connectDb();
  const result = await seedConfirmedSchedules();
  console.log(
    `Seed concluído: ${result.communitiesCount} comunidades confirmadas, ${result.entriesSeeded} horários inseridos.`,
  );
  await disconnectDb();
}

main().catch((error) => {
  console.error("Erro ao executar seed de horários:", error);
  process.exit(1);
});
