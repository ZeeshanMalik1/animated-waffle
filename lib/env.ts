import { z } from "zod";

/**
 * Zod-validated environment (P1-T03). Import `getEnv()` to read env; it is
 * the only place that touches `process.env` for app configuration.
 *
 * Behavior:
 *  - production: hard-fail, listing every missing/invalid variable.
 *  - development/test: warn and continue (a missing MONGODB_URI means DB
 *    routes fail at runtime with a clear message; the build still works so
 *    CI can run without secrets).
 */
const baseSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  AUTH_TRUST_HOST: z
    .string()
    .default("true")
    .transform((v) => v.toLowerCase() === "true"),
  REALTIME_PROVIDER: z.enum(["ably", "none"]).default("none"),
  ABLY_APP_ID: z.string().optional(),
  ABLY_KEY: z.string().optional(),
  STORAGE_PROVIDER: z.enum(["local", "s3", "none"]).default("local"),
  EMAIL_PROVIDER: z.enum(["resend", "smtp", "none"]).default("none"),
  INTEGRATION_ENCRYPTION_KEY: z.string().optional(),
  GITHUB_CLIENT_ID: z.string().optional(),
  GITHUB_CLIENT_SECRET: z.string().optional(),
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  AI_PROVIDER: z.string().optional(),
});

/** Hard requirements, enforced only in production. */
const prodRequired = z.object({
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
  AUTH_SECRET: z.string().min(32, "AUTH_SECRET must be at least 32 characters"),
});

export interface Env extends z.infer<typeof baseSchema> {
  MONGODB_URI: string; // empty string in dev when unset
  AUTH_SECRET: string; // empty string in dev when unset
}

let cached: Env | undefined;

export function getEnv(): Env {
  if (cached) return cached;

  const base = baseSchema.parse(process.env);
  const isProd = base.NODE_ENV === "production";
  const isBuild = process.env.NEXT_PHASE === "phase-production-build";

  if (isProd && !isBuild) {
    const result = prodRequired.safeParse(process.env);
    if (!result.success) {
      const issues = result.error.issues.map(
        (i) => `  ${i.path.join(".")}: ${i.message}`
      );
      throw new Error(
        `Production environment is missing variables:\n${issues.join("\n")}\n` +
          "See .env.example."
      );
    }
    cached = {
      ...base,
      MONGODB_URI: process.env.MONGODB_URI as string,
      AUTH_SECRET: process.env.AUTH_SECRET as string,
    };
    return cached;
  }

  // dev/test: tolerate missing hard requirements, but say so loudly once.
  const missing: string[] = [];
  if (!process.env.MONGODB_URI) missing.push("MONGODB_URI");
  if (!process.env.AUTH_SECRET) missing.push("AUTH_SECRET");
  if (missing.length > 0) {
    console.warn(
      `[env] ${missing.join(", ")} not set — database and auth routes will fail at runtime. ` +
        "Copy .env.example to .env and fill them in."
    );
  }
  cached = {
    ...base,
    MONGODB_URI: process.env.MONGODB_URI ?? "",
    AUTH_SECRET: process.env.AUTH_SECRET ?? "",
  };
  return cached;
}
