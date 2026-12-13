import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { memoryAdapter } from "@better-auth/memory-adapter";
import { MongoClient } from "mongodb";
import { getEnv } from "@/lib/env";

/**
 * Better Auth setup (P1-T06, ADR-002/003).
 *
 * Identity + sessions live in Better Auth's own collections (user, session,
 * verification) via the first-party `@better-auth/mongo-adapter` (D-008).
 * Society domain data (profiles, orgs, memberships) lives in OUR Mongoose
 * collections, joined 1:1 to the auth user by email + `authUserId`
 * (ADR-003).
 *
 * The mongodb driver's `Db` handle is lazy — operations trigger
 * server-connection on demand, so Better Auth uses its own pool,
 * independent of Mongoose. No replica-set transactions by default
 * (Atlas free tier); set MONGO_TRANSACTIONS=true on a dedicated
 * replica-set cluster.
 */
const mongoClientCache = new Map<string, MongoClient>();

function authDatabase() {
  const env = getEnv();

  if (!env.MONGODB_URI) {
    // Dev/CI-only fallback: in-memory store. Sign-in/sign-up work against
    // it but data is lost on restart. Keeps `next build` functioning
    // without a MONGODB_URI.
    if (env.NODE_ENV !== "production") {
      console.warn(
        "[auth] MONGODB_URI not set — Better Auth is running in-memory. " +
          "Set MONGODB_URI for real persistence."
      );
    }
    return memoryAdapter({});
  }

  let client = mongoClientCache.get(env.MONGODB_URI);
  if (!client) {
    client = new MongoClient(env.MONGODB_URI, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: env.NODE_ENV === "production" ? 5000 : 15000,
    });
    mongoClientCache.set(env.MONGODB_URI, client);
  }

  const useTx = process.env.MONGO_TRANSACTIONS?.toLowerCase() === "true";
  return mongodbAdapter(client.db(), {
    transaction: useTx,
  });
}

export const auth = betterAuth({
  database: authDatabase(),
  secret:
    getEnv().AUTH_SECRET ||
    "dev-only-insecure-secret-please-set-AUTH_SECRET-0000000000",
  baseURL: getEnv().NEXT_PUBLIC_APP_URL,
  emailAndPassword: {
    enabled: true,
    // Flip to true once an email provider is configured (Phase 6).
    requireEmailVerification: false,
    // Dev fallback: print verification/reset links to the server console so
    // the flow is completable locally. Honest, not silent.
    sendVerificationEmail: async ({ user, url }: { user: { email: string }; url: string }) => {
      console.log(
        `[auth] email verification for ${user.email} (email provider not configured): ${url}`
      );
    },
    sendResetPassword: async ({ user, url }: { user: { email: string }; url: string }) => {
      console.log(
        `[auth] password reset for ${user.email} (email provider not configured): ${url}`
      );
    },
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 300,
    },
  },
  user: {
    additionalFields: {
      timezone: { type: "string", required: false },
    },
  },
});

export type Auth = typeof auth;
