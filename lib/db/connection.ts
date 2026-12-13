import mongoose from "mongoose";
import { getEnv } from "@/lib/env";
import { InternalError } from "@/lib/errors";

/**
 * Mongoose connection singleton (P1-T04).
 *
 * Next.js dev hot-reload re-imports modules; caching the connect promise on
 * globalThis guarantees one pool per process and prevents the classic
 * "too many connections" bug. Server-only — never import from a client file.
 */
type Cached = typeof globalThis & {
  __socMongoose?: { promise: Promise<typeof mongoose>; conn?: typeof mongoose };
};

const g = globalThis as Cached;

export function connectDB(): Promise<typeof mongoose> {
  if (!g.__socMongoose) {
    g.__socMongoose = { promise: undefined as unknown as Promise<typeof mongoose> };
  }
  if (g.__socMongoose.promise) return g.__socMongoose.promise;

  const uri = getEnv().MONGODB_URI;
  const promise = mongoose
    .connect(uri, {
      // Connection limits sized for a small app; Mongo handles the rest.
      maxPoolSize: 10,
    })
    .then((conn) => {
      g.__socMongoose!.conn = conn;
      if (process.env.NODE_ENV === "development") {
        console.log("[db] connected to MongoDB");
      }
      return conn;
    });

  g.__socMongoose.promise = promise;
  return promise;
}

/**
 * Await a live connection; throws a clear InternalError when MONGODB_URI is
 * not configured so the failure is understandable, not a stack of "no
 * connection".
 */
export async function db(): Promise<typeof mongoose> {
  try {
    return await connectDB();
  } catch (err) {
    if (err instanceof InternalError) throw err;
    throw new InternalError("Database connection failed", err);
  }
}

/** Disconnect cleanly (used by tests + graceful shutdown). */
export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
}
