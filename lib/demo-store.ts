import { env } from "cloudflare:workers";
import { ApiError } from "../features/shared/http";

const lifetime = 24 * 60 * 60 * 1000;
type Kind = "cloud" | "quality";
export async function openSession<T>(req: Request, kind: Kind, seed: T) {
  const db = env.DB;
  if (!db) throw new ApiError(503, "Demo storage is temporarily unavailable.");
  const name = `aiu_${kind}`;
  const value = req.headers
    .get("cookie")
    ?.split(";")
    .map((s) => s.trim())
    .find((s) => s.startsWith(name + "="))
    ?.slice(name.length + 1);
  const candidate = value && /^[a-f0-9]{32}$/.test(value) ? value : null;
  const now = Date.now();
  let row = candidate
    ? await db
        .prepare(
          "SELECT payload, revision FROM demo_sessions WHERE id=? AND kind=? AND expires_at>?",
        )
        .bind(candidate, kind, now)
        .first<{ payload: string; revision: number }>()
    : null;
  let id = candidate;
  let cookie: string | null = null;
  if (!row) {
    id = crypto.randomUUID().replaceAll("-", "");
    await db
      .prepare(
        "INSERT INTO demo_sessions (id, kind, payload, revision, expires_at) VALUES (?, ?, ?, 0, ?)",
      )
      .bind(id, kind, JSON.stringify(seed), now + lifetime)
      .run();
    row = { payload: JSON.stringify(seed), revision: 0 };
    cookie = `${name}=${id}; Path=/; Max-Age=86400; HttpOnly; SameSite=Strict${new URL(req.url).protocol === "https:" ? "; Secure" : ""}`;
    await db
      .prepare(
        "DELETE FROM demo_sessions WHERE id IN (SELECT id FROM demo_sessions WHERE expires_at<=? LIMIT 100)",
      )
      .bind(now)
      .run();
  }
  const data = JSON.parse(row.payload) as T;
  const revision = row.revision;
  return {
    data,
    cookie,
    async save(next: T) {
      const payload = JSON.stringify(next);
      if (payload.length > 180000)
        throw new ApiError(
          400,
          "This demo session has reached its record limit. Reset it to continue.",
        );
      const result = await db
        .prepare(
          "UPDATE demo_sessions SET payload=?, revision=revision+1 WHERE id=? AND kind=? AND revision=? AND expires_at>?",
        )
        .bind(payload, id, kind, revision, Date.now())
        .run();
      if (result.meta.changes !== 1)
        throw new ApiError(409, "This session changed. Refresh and try again.");
    },
    async reset() {
      await db
        .prepare("DELETE FROM demo_sessions WHERE id=? AND kind=?")
        .bind(id, kind)
        .run();
    },
  };
}
