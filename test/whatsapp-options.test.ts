import assert from "node:assert/strict";
import { test } from "node:test";
import { createAdapter } from "../src/index.js";
import { connectionOptions } from "../src/providers/whatsapp/connection.js";

test("WhatsApp sockets advertise the supported Web revision", (t) => {
  const proxy = process.env.HTTPS_PROXY;

  delete process.env.HTTPS_PROXY;
  t.after(() => {
    if (proxy !== undefined) process.env.HTTPS_PROXY = proxy;
  });
  assert.deepEqual(connectionOptions().version, [2, 3000, 1057137051]);
});

test("WhatsApp factory keeps storage functions out of worker messages", async () => {
  const adapter = createAdapter({
    provider: "whatsapp",
    accountId: "test",
    storage: {
      async read() {
        return undefined;
      },
      async writeBatch() {},
    },
  });
  try {
    await assert.rejects(adapter.connect(), { code: "AUTH_REQUIRED" });
  } finally {
    await adapter.disconnect();
  }
});
