import { ApiError } from "../../shared/http.ts";

// The platform supplies an authenticated, site scoped subject. Neither a
// browser token nor a caller chosen role determines ownership.
export async function verifiedOwnerKey(subject: string | null) {
  if (!subject) throw new ApiError(401, "Sign in to open your private review workspace.");
  const digest = await crypto.subtle.digest(
    "SHA-256", new TextEncoder().encode("aiu-verified-quality:" + subject),
  );
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
}
export function verifiedReviewer(body: Record<string, unknown>) {
  // Every authenticated visitor owns their own independent fictional workspace.
  // A contributor or administrator cannot be selected through the request.
  return { ...body, role: "reviewer" as const };
}
