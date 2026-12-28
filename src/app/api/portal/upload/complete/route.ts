import { PORTAL_CONFIG as C } from "@/lib/google/config";
import { findChild, getFile } from "@/lib/google/drive";
import { json, requireUser, sameOrigin } from "@/lib/portal-api";
import { logActivity } from "@/lib/portal-access";
import { requestIp } from "@/lib/portal-session";

export const runtime = "nodejs";

/** Records a finished upload in the activity log after checking it landed in the client's uploads folder. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "Bad origin" }, 403);
  const user = await requireUser("client");
  if (!user || user.kind !== "client") return json({ error: "Please sign in again." }, 401);
  const { fileId } = (await request.json().catch(() => ({}))) as { fileId?: string };
  const uploads = await findChild(user.access.folderId, C.uploadsFolder, true);
  const file = fileId ? await getFile(fileId).catch(() => null) : null;
  if (!uploads || !file || file.parents?.[0] !== uploads.id) return json({ error: "Upload not found" }, 404);
  await logActivity({ email: user.email, role: "client", action: "upload", item: `${user.access.company} / ${file.name}`, itemId: file.id, ip: await requestIp() });
  return json({ ok: true });
}
