import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { eraseSql, parseEraseArgs, rowsChanged } from "./erase-waitlist-email";

const { DatabaseSync } = createRequire(import.meta.url)("node:sqlite") as {
  DatabaseSync: new (
    path: string,
  ) => {
    exec(sql: string): void;
    prepare(sql: string): {
      run(...params: unknown[]): { changes: number | bigint };
      get(...params: unknown[]): Record<string, unknown> | undefined;
    };
  };
};

const WRANGLER_RESULT = (changes: number) => `🌀 Executing on local database DB:
[
  {
    "results": [],
    "success": true,
    "meta": {
      "duration": 1,
      "changes": ${changes},
      "last_row_id": 0,
      "changed_db": ${changes > 0},
      "size_after": 0,
      "rows_read": 1,
      "rows_written": ${changes}
    }
  }
]
`;

function apply(email: string, stored = "person@example.com") {
  const sqlite = new DatabaseSync(":memory:");
  sqlite.exec(`CREATE TABLE waitlist (
    email text primary key,
    status text,
    sync_error text default 'diagnostic containing metadata',
    confirmed_at integer,
    erased_at integer,
    name text,
    ip text,
    ip_bucket text,
    user_agent text,
    country text,
    referer text,
    utm_source text,
    utm_medium text,
    utm_campaign text
  )`);
  sqlite
    .prepare(
      `INSERT INTO waitlist (
        email, status, confirmed_at, name, ip, ip_bucket, user_agent,
        country, referer, utm_source, utm_medium, utm_campaign
      ) VALUES (?, 'pending', 1, 'Paws', '203.0.113.7', '203.0.113.7', 'agent',
        'US', 'https://conpaws.com', 'web', 'post', 'launch')`,
    )
    .run(stored);
  const statement = eraseSql(email).replace(/;\s*$/, "");
  const changes = Number(sqlite.prepare(statement).run().changes);
  const row = sqlite
    .prepare(
      "SELECT status, name, ip, erased_at, confirmed_at, sync_error FROM waitlist WHERE email = ?",
    )
    .get(stored);
  return { changes, row };
}

describe("erase-waitlist-email", () => {
  it("requires one address and an explicit remote flag", () => {
    expect(parseEraseArgs(["Person@Example.com"])).toEqual({
      email: "person@example.com",
      remote: false,
    });
    expect(parseEraseArgs(["person@example.com", "--remote"])).toEqual({
      email: "person@example.com",
      remote: true,
    });
    expect(() => parseEraseArgs([])).toThrow(/Usage/);
    expect(() => parseEraseArgs(["not-an-email"])).toThrow(/Usage/);
    expect(() => parseEraseArgs(["person@example.com", "--yes"])).toThrow(
      /Usage/,
    );
  });

  it("erases the matching row and reports zero rows for a typo", () => {
    const erased = apply("person@example.com");
    expect(erased.changes).toBe(1);
    expect(erased.row).toMatchObject({
      status: "unsubscribed",
      name: "",
      ip: null,
      confirmed_at: null,
      sync_error: null,
    });
    expect(erased.row?.erased_at).toEqual(expect.any(Number));

    expect(apply("other@example.com").changes).toBe(0);
    expect(apply("other@example.com").row).toMatchObject({
      status: "pending",
      name: "Paws",
    });
  });

  it("erases an apostrophe address accepted at signup and still rejects SQL fragments", () => {
    const { email } = parseEraseArgs(["O'Fox@example.com"]);
    expect(apply(email, "o'fox@example.com").changes).toBe(1);
    expect(() => parseEraseArgs(["x';--@example.com"])).toThrow(/Usage/);
  });

  it("reads wrangler's change count and rejects a silent no-op", () => {
    expect(rowsChanged(WRANGLER_RESULT(1))).toBe(1);
    expect(rowsChanged(WRANGLER_RESULT(0))).toBe(0);
    expect(rowsChanged("Executed 1 command.")).toBeNull();
    expect(rowsChanged('[{"success": true}]')).toBeNull();
  });
});
