import { describe, expect, it, vi } from "vitest";

const ORIGINAL = { ...process.env };

describe("env validation", () => {
  it("dev: missing MONGODB_URI warns and returns empty string", async () => {
    delete process.env.MONGODB_URI;
    (process.env as Record<string, string>).NODE_ENV = "development";
    const { getEnv } = await import("@/lib/env");
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const env = getEnv();
    expect(env.MONGODB_URI).toBe("");
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
    Object.assign(process.env, ORIGINAL);
  });

  it("prod: valid values parse", async () => {
    (process.env as Record<string, string>).NODE_ENV = "production";
    process.env.MONGODB_URI = "mongodb://localhost:27017/soc";
    process.env.AUTH_SECRET = "x".repeat(40);
    process.env.AUTH_TRUST_HOST = "true";
    const { getEnv } = await import("@/lib/env");
    const env = getEnv();
    expect(env.AUTH_TRUST_HOST).toBe(true);
    Object.assign(process.env, ORIGINAL);
  });
});
