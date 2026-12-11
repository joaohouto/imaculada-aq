import mongoose, { type Mongoose } from "mongoose";
import { getEnv } from "@/lib/env";

interface MongooseCache {
  conn: Mongoose | null;
  promise: Promise<Mongoose> | null;
  uri: string | null;
}

declare global {
  var __imaculadaMongooseCache: MongooseCache | undefined;
}

function getCache(): MongooseCache {
  if (!globalThis.__imaculadaMongooseCache) {
    globalThis.__imaculadaMongooseCache = {
      conn: null,
      promise: null,
      uri: null,
    };
  }
  return globalThis.__imaculadaMongooseCache;
}

/**
 * Conexão Mongoose em singleton (segura para serverless e hot-reload).
 * Reaproveita a mesma instância de conexão entre chamadas com a mesma URI.
 */
export async function connectDb(explicitUri?: string): Promise<Mongoose> {
  const uri = explicitUri ?? getEnv().MONGODB_URI;
  const cache = getCache();

  if (cache.conn && cache.uri === uri && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  if (cache.uri && cache.uri !== uri && mongoose.connection.readyState !== 0) {
    await disconnectDb();
  }

  if (!cache.promise || cache.uri !== uri) {
    cache.uri = uri;
    cache.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
      })
      .then((instance) => {
        cache.conn = instance;
        return instance;
      })
      .catch((error: unknown) => {
        cache.promise = null;
        cache.conn = null;
        cache.uri = null;
        throw error;
      });
  }

  return cache.promise;
}

export async function disconnectDb(): Promise<void> {
  const cache = getCache();
  cache.conn = null;
  cache.promise = null;
  cache.uri = null;

  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function isDbConnected(): boolean {
  return mongoose.connection.readyState === 1;
}
