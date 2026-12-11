import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDb, disconnectDb } from "@/server/db/connect";

let memoryServer: MongoMemoryServer | null = null;

export async function startMemoryDb(): Promise<string> {
  if (!memoryServer) {
    memoryServer = await MongoMemoryServer.create();
  }
  const uri = memoryServer.getUri();
  await connectDb(uri);
  await Promise.all(
    Object.values(mongoose.models).map((model) => model.syncIndexes()),
  );
  return uri;
}

export async function clearMemoryDb(): Promise<void> {
  if (mongoose.connection.readyState !== 1) {
    return;
  }
  const collections = mongoose.connection.collections;
  await Promise.all(
    Object.values(collections).map((collection) => collection.deleteMany({})),
  );
}

export async function stopMemoryDb(): Promise<void> {
  await disconnectDb();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
