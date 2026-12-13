import { beforeAll, afterAll, expect } from "vitest";
import mongoose from "mongoose";

/**
 * Test setup: spins up mongodb-memory-server conditionally.
 * Pure unit tests (under tests/unit) should not trigger a DB download.
 * Integration tests (under tests/integration) can trigger it if no
 * MONGODB_TEST_URI is set.
 */

export let integrationAvailable = false;
let mongod: any;

beforeAll(async () => {
  // Check the current test file path via Vitest's expect state.
  const testPath = expect.getState().testPath || "";
  const isIntegration = testPath.includes("integration");
  if (!isIntegration) return;

  const external = process.env.MONGODB_TEST_URI;
  if (external) {
    try {
      await mongoose.connect(external);
      integrationAvailable = true;
      return;
    } catch (err) {
      console.warn("[tests] MONGODB_TEST_URI connect failed:", err);
    }
  }

  try {
    const { MongoMemoryServer } = await import("mongodb-memory-server");
    mongod = await MongoMemoryServer.create();
    const uri = mongod.getUri();
    await mongoose.connect(uri);
    integrationAvailable = true;
  } catch (err) {
    console.warn(
      "[tests] in-memory Mongo unavailable (binary download blocked?) — " +
        "integration tests will skip:",
      err instanceof Error ? err.message : err
    );
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (mongod) await mongod.stop();
});

export function isIntegrationDBAvailable(): boolean {
  return integrationAvailable || mongoose.connection.readyState === 1;
}
