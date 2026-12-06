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
import { openSession } from "../../../lib/demo-store";
import { ask, evaluate, docs } from "../../../features/assistant/engine";
import { evaluateHoldout } from "../../../features/assistant/holdout";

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
  const path = new URL(req.url).pathname,
    method = req.method;
  if (path === "/api/health" && method === "GET")
    return json({ status: "ok", mode: "independent demo" });
  if (path === "/api/catalogue" && method === "GET") return json(catalogue);
  if (path === "/api/assistant/sources" && method === "GET") return json(docs);
  if (path === "/api/assistant/evaluation" && method === "GET")
    return json(evaluate());
  if (path === "/api/assistant/holdout" && method === "GET")
    return json(evaluateHoldout());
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
    const session = await openSession(req, "quality", seedReviews);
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
        const body = await input(req),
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
  try {
    return await route(req);
  } catch (e) {
    if (e instanceof ApiError) return json({ error: e.message }, e.status);
    return json(
      { error: "The demo could not complete this request. Please try again." },
      500,
    );
  }
}
export const GET = handle;
export const POST = handle;
export const PATCH = handle;
