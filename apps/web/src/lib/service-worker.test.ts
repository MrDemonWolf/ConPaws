import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

const script = readFileSync(
  new URL("../../public/sw.js", import.meta.url),
  "utf8",
);
const origin = "https://example.com";

function worker(status = 200) {
  const cache = { put: vi.fn(), delete: vi.fn() };
  const match = vi.fn().mockResolvedValue(undefined);
  const response = {
    status,
    ok: status === 200,
    type: "basic",
    clone: () => ({}),
  };
  const fetch = vi.fn().mockResolvedValue(response);
  const listeners = new Map<string, (event: unknown) => void>();
  runInNewContext(script, {
    self: {
      location: { origin },
      addEventListener: (name: string, listener: (event: unknown) => void) =>
        listeners.set(name, listener),
    },
    caches: { match, open: async () => cache },
    fetch,
    URL,
    Response,
  });
  async function request(path: string, method = "GET") {
    const event = {
      request: new Request(new URL(path, origin), { method }),
      respondWith: vi.fn(),
      waitUntil: vi.fn(),
    };
    listeners.get("fetch")?.(event);
    const result = await event.respondWith.mock.calls[0]?.[0];
    await Promise.all(event.waitUntil.mock.calls.map(([task]) => task));
    return { result, event };
  }
  return { request, cache, match, response };
}

describe("offline worker", () => {
  it.each(["/ja", "/_next/static/chunk.js"])(
    "keeps the %s cache write alive",
    async (path) => {
      const { request, cache, response } = worker();
      const { result, event } = await request(path);
      expect(result).toBe(response);
      expect(cache.put).toHaveBeenCalledOnce();
      expect(event.waitUntil).toHaveBeenCalledOnce();
    },
  );
  it("keeps static assets online if cache reads fail", async () => {
    const { request, match, response } = worker();
    match.mockRejectedValue(new Error("cache unavailable"));
    expect((await request("/_next/static/chunk.js")).result).toBe(response);
  });
  it.each([404, 410])("evicts a withdrawn schedule on %i", async (status) => {
    const { request, cache } = worker(status);
    const { event } = await request("/ja/c/sample");
    expect(cache.delete).toHaveBeenCalledWith(event.request, {
      ignoreVary: true,
    });
    expect(cache.put).not.toHaveBeenCalled();
  });
  it("does not replace an offline document on a temporary outage", async () => {
    const { request, cache } = worker(503);
    await request("/c/sample");
    expect(cache.delete).not.toHaveBeenCalled();
    expect(cache.put).not.toHaveBeenCalled();
  });

  it("preserves unrelated caches when the kill switch is used", async () => {
    const remove = vi.fn();
    let activate: ((event: unknown) => void) | undefined;
    const waitUntil = vi.fn();
    runInNewContext(
      script.replace("const ENABLED = true", "const ENABLED = false"),
      {
        self: {
          registration: { unregister: vi.fn() },
          addEventListener: (
            name: string,
            listener: (event: unknown) => void,
          ) => {
            if (name === "activate") activate = listener;
          },
        },
        caches: {
          keys: async () => ["conpaws-v1-old", "unrelated"],
          delete: remove,
        },
      },
    );
    activate?.({ waitUntil });
    await waitUntil.mock.calls[0]?.[0];
    expect(remove.mock.calls).toEqual([["conpaws-v1-old"]]);
  });

  it("does not intercept signup, live counts or external hosts", async () => {
    const { request } = worker();
    for (const path of ["/api/waitlist/count", "https://other.example.com/"]) {
      expect((await request(path)).event.respondWith).not.toHaveBeenCalled();
    }
    expect(
      (await request("/api/waitlist", "POST")).event.respondWith,
    ).not.toHaveBeenCalled();
  });
});
