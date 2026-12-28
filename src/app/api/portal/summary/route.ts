import { PORTAL_CONFIG as C } from "@/lib/google/config";
import { listChildren } from "@/lib/google/drive";
import { json, requireUser } from "@/lib/portal-api";

export const runtime = "nodejs";

/** Client overview: the company's top folders and their latest uploads. */
export async function GET() {
  const user = await requireUser("client");
  if (!user || user.kind !== "client") return json({ error: "Please sign in again." }, 401);
  const root = await listChildren(user.access.folderId);
  const folders = root.filter((i) => i.isFolder && !i.name.startsWith("_"));
  const uploadsFolder = folders.find((f) => f.name === C.uploadsFolder);
  const uploads = uploadsFolder ? (await listChildren(uploadsFolder.id)).filter((i) => !i.isFolder) : [];
  uploads.sort((a, b) => b.modifiedTime.localeCompare(a.modifiedTime));
  return json({
    company: user.access.company,
    folders: folders.map((f) => ({ id: f.id, name: f.name })),
    uploadsFolderId: uploadsFolder?.id ?? null,
    uploadsCount: uploads.length,
    uploads: uploads.slice(0, 20),
  });
}
