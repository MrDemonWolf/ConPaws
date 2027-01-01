import { afterEach, expect, it, vi } from "vitest";
import { reconcile, syncSubscriptionStatuses } from "../src/lib/waitlist";
import worker from "./reconcile";

vi.mock("../src/lib/waitlist", () => ({
  reconcile: vi.fn(),
  syncSubscriptionStatuses: vi.fn(),
}));

afterEach(() => vi.restoreAllMocks());

it("keeps query parameters out of status and replay failure diagnostics", async () => {
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const error = new Error("params: private");
  vi.mocked(syncSubscriptionStatuses).mockRejectedValue(error);
  vi.mocked(reconcile).mockRejectedValue(error);
  const args = [
    {},
    {
      DB: {},
      LISTMONK_BASE_URL: "https://lists.mrdemonwolf.com",
      LISTMONK_API_USER: "test",
      LISTMONK_API_TOKEN: "test",
      LISTMONK_LIST_ID: "3",
    },
  ] as Parameters<typeof worker.scheduled>;
  await expect(worker.scheduled(...args)).rejects.toThrow(
    "waitlist reconciler: pass failed",
  );
  expect(log).toHaveBeenCalledWith("waitlist reconciler: status sync failed");
  expect(log.mock.calls.flat()).not.toContain(error);
});
