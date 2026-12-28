import { downloadResponse, getFile, isInside } from "@/lib/google/drive";
import { activeCompanyFolders } from "@/lib/google/drive";
import { json, requireUser } from "@/lib/portal-api";
import { logActivity } from "@/lib/portal-access";
import { requestIp } from "@/lib/portal-session";

export const runtime = "nodejs";
export const maxDuration = 300;

export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (!user) return json({ error: "Please sign in again." }, 401);
  const { id } = await params;
  const file = await getFile(id).catch(() => null);
  if (!file || file.mimeType === "application/vnd.google-apps.folder") return json({ error: "Not found" }, 404);

  let allowed = false;
  if (user.kind === "client") allowed = await isInside(id, user.access.folderId);
  else {
    const company = new URL(request.url).searchParams.get("company") || "";
    const root = (await activeCompanyFolders()).get(company);
    allowed = !!root && (await isInside(id, root));
  }
  if (!allowed) return json({ error: "Not found" }, 404);

  const upstream = await downloadResponse(file);
  const isGoogleDoc = file.mimeType.startsWith("application/vnd.google-apps.");
  const name = isGoogleDoc ? `${file.name}.pdf` : file.name;
  await logActivity({ email: user.email, role: user.kind, action: "download", item: name, itemId: id, ip: await requestIp() });
  return new Response(upstream.body, {
    headers: {
      "Content-Type": isGoogleDoc ? "application/pdf" : file.mimeType || "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
      ...(upstream.headers.get("content-length") ? { "Content-Length": upstream.headers.get("content-length") as string } : {}),
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
