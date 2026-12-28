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
  // Every "Client Uploads" folder at the top of the company (the migrated one and the portal one can both exist).
  const wanted = C.uploadsFolder.trim().toLowerCase();
  const uploadFolders = folders.filter((f) => f.name.trim().toLowerCase() === wanted);
  const uploadsFolder = uploadFolders[0];
  const lists = await Promise.all(uploadFolders.map((f) => listChildren(f.id)));
  const uploads = lists.flat().filter((i) => !i.isFolder);
  uploads.sort((a, b) => (b.modifiedTime || "").localeCompare(a.modifiedTime || ""));
  return json({
    company: user.access.company,
    folders: folders.map((f) => ({ id: f.id, name: f.name })),
    uploadsFolderId: uploadsFolder?.id ?? null,
    uploadsCount: uploads.length,
    uploads: uploads.slice(0, 20),
  });
}
