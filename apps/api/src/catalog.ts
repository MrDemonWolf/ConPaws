import { createCatalogClock } from "@conpaws/catalog/clock";
import { PUBLIC_CATALOG_SLUG } from "@conpaws/catalog/slug";
import { z } from "zod";
import type { Bindings } from "./bindings";

/**
 * Read-only access to the published catalog.
 *
 * This is the only module that may touch `CATALOG_DB`. The binding has write
 * access (D1 has no row-level security), so the read-only boundary is the
 * code in this file: snapshot reads keyed on the convention's current
 * published revision, and nothing else. `catalog.binding.test.ts` fails the
 * build if the binding name shows up anywhere else under src/.
 */

const availability = z.enum([
  "unknown",
  "not-open",
  "open",
  "waitlist",
  "sold-out",
  "closed",
]);
const scheduleStatus = z.enum(["not-released", "partial", "complete"]);

// Published rows also supply legacy organizer links outside the snapshot.
function organizerUrl(value: string) {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password
      ? value.trim()
      : "";
  } catch {
    return "";
  }
}

function isRealDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(isRealDate);
const wallClock = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
  .refine((value) => {
    const hour = Number(value.slice(11, 13));
    const minute = Number(value.slice(14, 16));
    return hour < 24 && minute < 60 && isRealDate(value.slice(0, 10));
  });
export const publicConventionSlugSchema = z
  .string()
  .min(2)
  .max(96)
  .regex(PUBLIC_CATALOG_SLUG);

const publicMetadataSchema = z
  .object({
    id: z.string().min(1),
    slug: publicConventionSlugSchema,
    name: z.string().min(1),
    acronym: z.string(),
    city: z.string(),
    region: z.string(),
    country: z.string(),
    startsOn: isoDate,
    endsOn: isoDate,
    timezone: z.string().min(1),
    venue: z.string(),
    officialUrl: z.string().transform(organizerUrl).default(""),
    providedBy: z.enum(["conpaws_staff", "organizer"]).default("conpaws_staff"),
    availability,
    scheduleStatus,
    revision: z.number().int().positive(),
  })
  .refine((value) => value.startsOn <= value.endsOn);

const publicIndexSchema = publicMetadataSchema
  .safeExtend({ sessionCount: z.number().int().nonnegative() })
  .refine((value) => createCatalogClock(value.timezone) !== null)
  .refine(
    (value) =>
      (value.scheduleStatus === "not-released") === (value.sessionCount === 0),
  );

/** Strict public shape. Unknown and private fields are stripped before responses. */
export const publicConventionSchema = publicMetadataSchema
  .safeExtend({
    sessions: z.array(
      z.object({
        id: z.string().min(1),
        title: z.string().min(1),
        description: z.string(),
        room: z.string(),
        startsAt: wallClock,
        endsAt: wallClock,
        status: z.enum(["scheduled", "cancelled"]),
      }),
    ),
  })
  .refine((value) => {
    if (
      (value.scheduleStatus === "not-released") !==
      (value.sessions.length === 0)
    )
      return false;
    const clock = createCatalogClock(value.timezone);
    const ids = new Set<string>();
    return (
      clock !== null &&
      value.sessions.every(({ id, startsAt, endsAt }) => {
        if (ids.has(id)) return false;
        ids.add(id);
        return (
          startsAt < endsAt &&
          startsAt.slice(0, 10) >= value.startsOn &&
          endsAt.slice(0, 10) <= value.endsOn &&
          clock.hasMinute(startsAt) &&
          clock.hasMinute(endsAt)
        );
      })
    );
  });

export type PublicConvention = z.infer<typeof publicConventionSchema>;

/** The slice of D1 the read queries use, so tests can hand in a fake. */
export interface PublishedCatalogDatabase {
  prepare(query: string): {
    bind(...values: (string | number)[]): {
      first<T>(): Promise<T | null>;
    };
    all<T>(): Promise<{ results: T[] }>;
  };
}

export class CatalogUnavailableError extends Error {
  constructor(message = "Public catalog binding is unavailable.") {
    super(message);
    this.name = "CatalogUnavailableError";
  }
}

/** Keep the writable D1 handle inside this read-query module. */
function requireCatalogDatabase(env: Bindings): PublishedCatalogDatabase {
  if (!env.CATALOG_DB) throw new CatalogUnavailableError();
  return env.CATALOG_DB;
}

export function parsePublicSnapshot(json: string): PublicConvention {
  let value: unknown;
  try {
    value = JSON.parse(json);
  } catch {
    throw new Error("Published catalog snapshot is not valid JSON.");
  }
  const parsed = publicConventionSchema.safeParse(value);
  if (!parsed.success) {
    throw new Error(
      "Published catalog snapshot does not match the public schema.",
    );
  }
  return parsed.data;
}

export type PublicConventionIndex = z.infer<typeof publicIndexSchema>;

interface Publication {
  convention_id: string;
  published_slug: string | null;
  revision: number;
  source_url: string;
}

function matchesPublication(
  value: PublicConvention | PublicConventionIndex,
  row: Publication,
) {
  return (
    value.id === row.convention_id &&
    value.slug === row.published_slug &&
    value.revision === row.revision
  );
}

export async function listPublishedSnapshots(
  database: PublishedCatalogDatabase,
) {
  // Keep unreadable publications visible to the empty-catalog check without
  // sending full schedules to the Worker when an index is available.
  const result = await database
    .prepare(
      `SELECT * FROM (
         SELECT r.convention_id, c.published_slug, r.revision, r.source_url,
                CASE WHEN json_valid(r.index_json) THEN
                  CASE WHEN c.published_slug = json_extract(r.index_json, '$.slug')
                       THEN r.index_json END
                END AS index_json,
                CASE WHEN json_valid(r.index_json) THEN NULL
                     WHEN json_valid(r.snapshot_json) THEN r.snapshot_json END AS snapshot_json
           FROM convention_revisions r
           JOIN conventions c ON c.id = r.convention_id AND c.published_revision = r.revision
          WHERE c.status = 'published' AND c.published_slug IS NOT NULL
       )
       ORDER BY json_extract(COALESCE(index_json, snapshot_json), '$.startsOn'),
                json_extract(COALESCE(index_json, snapshot_json), '$.name')`,
    )
    .all<
      Publication & {
        index_json: string | null;
        snapshot_json: string | null;
      }
    >();
  const conventions: PublicConventionIndex[] = [];
  for (const row of result.results) {
    try {
      let entry: PublicConventionIndex;
      if (row.index_json === null) {
        if (row.snapshot_json === null) continue;
        const { sessions, ...metadata } = parsePublicSnapshot(
          row.snapshot_json,
        );
        entry = { ...metadata, sessionCount: sessions.length };
      } else {
        entry = publicIndexSchema.parse(JSON.parse(row.index_json));
      }
      if (!matchesPublication(entry, row)) continue;
      entry.officialUrl ||= organizerUrl(row.source_url);
      conventions.push(entry);
    } catch {
      console.error("catalog: skipped a published index");
    }
  }
  if (result.results.length && !conventions.length) {
    throw new CatalogUnavailableError("Published catalog is unreadable.");
  }
  return conventions;
}

type SnapshotRow = Publication & { snapshot_json: string };

function currentSnapshot(row: SnapshotRow | null) {
  if (!row) return null;
  try {
    const snapshot = parsePublicSnapshot(row.snapshot_json);
    if (!matchesPublication(snapshot, row)) return null;
    snapshot.officialUrl ||= organizerUrl(row.source_url);
    return snapshot;
  } catch {
    console.error("catalog: skipped a published snapshot");
    return null;
  }
}

export async function getPublishedSnapshot(
  database: PublishedCatalogDatabase,
  slug: string,
) {
  const row = await database
    .prepare(
      `SELECT r.convention_id, c.published_slug, r.revision, r.snapshot_json, r.source_url
         FROM convention_revisions r
         JOIN conventions c
           ON c.id = r.convention_id
          AND c.published_revision = r.revision
        WHERE c.status = 'published'
          AND c.published_slug = ?
        LIMIT 1`,
    )
    .bind(slug)
    .first<SnapshotRow>();
  return currentSnapshot(row);
}

export async function getPublishedRevisionSnapshot(
  database: PublishedCatalogDatabase,
  conventionId: string,
  revision: number,
) {
  const row = await database
    .prepare(
      `SELECT r.convention_id, c.published_slug, r.revision, r.snapshot_json, r.source_url
         FROM convention_revisions r
         JOIN conventions c ON c.id = r.convention_id
        WHERE c.status = 'published' AND c.id = ? AND r.revision = ?
          AND c.published_revision = r.revision AND c.published_slug IS NOT NULL
        LIMIT 1`,
    )
    .bind(conventionId, revision)
    .first<SnapshotRow>();
  return currentSnapshot(row);
}

export function getPublicPublishedRevisionSnapshot(
  env: Bindings,
  conventionId: string,
  revision: number,
) {
  return getPublishedRevisionSnapshot(
    requireCatalogDatabase(env),
    conventionId,
    revision,
  );
}

/**
 * The public reads the API exposes. Handlers get these and nothing else: the
 * raw handle never leaves this module, so no other file can run its own SQL
 * against the writable binding.
 */
export function listPublicPublishedSnapshots(env: Bindings) {
  return listPublishedSnapshots(requireCatalogDatabase(env));
}

export function getPublicPublishedSnapshot(env: Bindings, slug: string) {
  return getPublishedSnapshot(requireCatalogDatabase(env), slug);
}
