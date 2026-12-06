import {
  catalogue,
  seedRequests,
  submit,
  transition,
} from "../../../features/cloud/server/domain";
import {
  seedReviews,
  updateCheck,
  addComment,
  decide,
  exportCsv,
} from "../../../features/quality/server/domain";
import { ApiError } from "../../../features/shared/http";
import { openSession, openVerifiedSession, storageReady } from "../../../lib/demo-store";
import { getChatGPTUser } from "../../chatgpt-auth";
import { verifiedOwnerKey, verifiedReviewer } from "../../../features/quality/server/verified-policy";
import { ask, evaluate, docs } from "../../../features/assistant/engine";
import { evaluateHoldout } from "../../../features/assistant/holdout";
import { evaluateChallenge, evaluateValidation } from "../../../features/assistant/challenge";

export const dynamic = "force-dynamic";
function headers(cookie?: string | null) {
  const h = new Headers({
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  if (cookie) h.set("Set-Cookie", cookie);
  return h;
}
function json(data: unknown, status = 200, cookie?: string | null) {
  return Response.json(data, { status, headers: headers(cookie) });
}
async function input(req: Request) {
  if (!req.headers.get("content-type")?.startsWith("application/json"))
    throw new ApiError(415, "Send JSON.");
  if (req.headers.get("sec-fetch-site") === "cross-site")
    throw new ApiError(403, "Use the demo page to change records.");
  const length = Number(req.headers.get("content-length") || 0);
  if (length > 10000) throw new ApiError(413, "Request is too large.");
  const text = await req.text();
  if (text.length > 10000) throw new ApiError(413, "Request is too large.");
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new ApiError(400, "Invalid JSON.");
  }
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new ApiError(400, "Expected an object.");
  return data as Record<string, unknown>;
}
async function route(req: Request) {
  const originalPath = new URL(req.url).pathname;
  const verified = originalPath.startsWith("/api/verified/");
  const path = verified ? originalPath.replace("/api/verified/", "/api/") : originalPath;
  const method = req.method;
  let owner: string | null = null;
  if (verified) {
    if (!(path === "/api/reviews" || path.startsWith("/api/reviews/") || path === "/api/session/quality/reset"))
      throw new ApiError(404, "Endpoint not found.");
    owner = await verifiedOwnerKey((await getChatGPTUser())?.userId ?? null);
    if (method !== "GET" && req.headers.get("origin") && req.headers.get("origin") !== new URL(req.url).origin)
      throw new ApiError(403, "Use this workspace to change records.");
  }
  if (path === "/api/health" && method === "GET")
    return json({ status: "ok", mode: "independent demo" });
  if (path === "/api/readiness" && method === "GET") {
    const started = Date.now();
    const storage = await storageReady();
    return json({ status: storage ? "ready" : "degraded", storage, checkedAt: new Date().toISOString(), storageMs: Date.now() - started }, storage ? 200 : 503);
  }
  if (path === "/api/catalogue" && method === "GET") return json(catalogue);
  if (path === "/api/assistant/sources" && method === "GET") return json(docs);
  if (path === "/api/assistant/evaluation" && method === "GET")
    return json(evaluate());
  if (path === "/api/assistant/holdout" && method === "GET")
    return json(evaluateHoldout());
  if (path === "/api/assistant/challenge" && method === "GET")
    return json(evaluateChallenge());
  if (path === "/api/assistant/validation" && method === "GET")
    return json(evaluateValidation());
  if (path === "/api/assistant/ask" && method === "POST")
    return json(ask((await input(req)).question));
  if (
    path === "/api/requests" ||
    /^\/api\/requests\/[^/]+\/actions$/.test(path) ||
    path === "/api/session/cloud/reset"
  ) {
    const session = await openSession(req, "cloud", seedRequests);
    if (method === "GET" && path === "/api/requests")
      return json(session.data, 200, session.cookie);
    if (method === "POST") {
      const body = await input(req);
      if (path.endsWith("/reset")) {
        await session.reset();
        return json({ reset: true });
      }
      if (path === "/api/requests") {
        if (session.data.length >= 25)
          throw new ApiError(
            400,
            "Reset this demo before creating more requests.",
          );
        const row = submit(body);
        await session.save([row, ...session.data]);
        return json(row, 201, session.cookie);
      }
      const id = path.split("/")[3],
        current = session.data.find((r) => r.id === id);
      if (!current) throw new ApiError(404, "Request not found.");
      const row = transition(current, body);
      await session.save(session.data.map((r) => (r.id === id ? row : r)));
      return json(row, 200, session.cookie);
    }
  }
  if (
    path === "/api/reviews" ||
    path.startsWith("/api/reviews/") ||
    path === "/api/session/quality/reset"
  ) {
    const session = owner ? await openVerifiedSession(owner, seedReviews) : await openSession(req, "quality", seedReviews);
    if (method === "GET" && path === "/api/reviews")
      return json(session.data, 200, session.cookie);
    if (method === "POST" && path.endsWith("/reset")) {
      await input(req);
      await session.reset();
      return json({ reset: true });
    }
    const match = path.match(
      /^\/api\/reviews\/([^/]+)\/(checks\/([^/]+)|comments|decision|export)$/,
    );
    if (match) {
      const [, id, action, checkId] = match;
      const current = session.data.find((r) => r.id === id);
      if (!current) throw new ApiError(404, "Review not found.");
      if (action === "export" && method === "GET") {
        const h = headers(session.cookie);
        h.set("Content-Type", "text/csv; charset=utf-8");
        h.set(
          "Content-Disposition",
          'attachment; filename="review-evidence.csv"',
        );
        return new Response(exportCsv(current), { headers: h });
      }
      if (
        (checkId && method === "PATCH") ||
        ((action === "comments" || action === "decision") && method === "POST")
      ) {
        if (current.events.length >= 100 || current.comments.length >= 60)
          throw new ApiError(
            400,
            "Reset this demo before adding more records.",
          );
        const submitted = await input(req);
        const body = verified ? verifiedReviewer(submitted) : submitted,
          row = checkId
            ? updateCheck(current, checkId, body)
            : action === "comments"
              ? addComment(current, body)
              : decide(current, body);
        await session.save(session.data.map((r) => (r.id === id ? row : r)));
        return json(row, 200, session.cookie);
      }
    }
  }
  throw new ApiError(404, "Endpoint not found.");
}
async function handle(req: Request) {
  const start = Date.now();
  const requestId = crypto.randomUUID();
  let response: Response;
  try {
    response = await route(req);
  } catch (e) {
    response = e instanceof ApiError ? json({ error: e.message }, e.status) : json(
      { error: "The demo could not complete this request. Please try again." },
      500,
    );
  }
  const path = new URL(req.url).pathname;
  const group = path.startsWith("/api/verified/") ? "verified-quality" :
    path.startsWith("/api/assistant/") ? "assistant" : path.startsWith("/api/reviews") ||
    path.includes("/quality/") ? "quality" : path.startsWith("/api/requests") ||
    path.includes("/cloud/") ? "cloud" : "health-or-other";
  const record = { event: "demo.request", requestId, group, method: req.method,
    status: response.status, durationMs: Date.now() - start };
  // Never log user identity, IP, query text, payload, cookies, or record IDs.
  if (response.status >= 500) console.error(JSON.stringify(record));
  else console.info(JSON.stringify(record));
  response.headers.set("X-Request-Id", requestId);
  return response;
}
export const GET = handle;
export const POST = handle;
export const PATCH = handle;
