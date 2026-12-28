import { PORTAL_CONFIG as C } from "@/lib/google/config";
import { createUploadSession, ensureFolder } from "@/lib/google/drive";
import { json, requireUser, sameOrigin } from "@/lib/portal-api";

export const runtime = "nodejs";

/** Gives the browser a one-file upload address inside "<Company>/Client Uploads". */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Bad origin" }, 403);
  const user = await requireUser("client");
  if (!user || user.kind !== "client") return json({ error: "Please sign in again." }, 401);
  const { name, size, mimeType } = (await request.json().catch(() => ({}))) as { name?: string; size?: number; mimeType?: string };
  const clean = String(name || "").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-").trim().slice(0, 180);
  const ext = clean.split(".").pop()?.toLowerCase() || "";
  if (!clean || !C.allowedUploadExtensions.includes(ext)) {
    return json({ error: `This file type can't be uploaded. Allowed: ${C.allowedUploadExtensions.join(", ").toUpperCase()}` }, 400);
  }
  if (!size || size <= 0 || size > C.maxUploadBytes) return json({ error: "Files must be smaller than 100 MB." }, 400);

  const folderId = await ensureFolder(user.access.folderId, C.uploadsFolder);
  const uploadUrl = await createUploadSession({
    parentId: folderId,
    name: clean,
    mimeType: mimeType || "application/octet-stream",
    size,
    origin: new URL(request.url).origin,
    description: `Uploaded by ${user.email} through the client portal on ${new Date().toISOString()}`,
  });
  return json({ uploadUrl });
}
