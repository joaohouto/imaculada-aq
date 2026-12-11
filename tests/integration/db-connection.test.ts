import { afterAll, describe, expect, it } from "vitest";
import { connectDb, isDbConnected } from "@/server/db/connect";
import { startMemoryDb, stopMemoryDb } from "../helpers/memory-db";

describe("connectDb (singleton)", () => {
  afterAll(async () => {
    await stopMemoryDb();
  });

  it("reaproveita a mesma instância de conexão entre chamadas sequenciais e concorrentes", async () => {
    const uri = await startMemoryDb();

    const [first, second] = await Promise.all([connectDb(uri), connectDb(uri)]);
    const third = await connectDb(uri);

    expect(isDbConnected()).toBe(true);
    expect(first).toBe(second);
    expect(second).toBe(third);
  });
});
