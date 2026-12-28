import { activeCompanyFolders, getFile, isInside, listChildren } from "@/lib/google/drive";

type FileInfo = Awaited<ReturnType<typeof getFile>>;
import { json, requireUser } from "@/lib/portal-api";
import { PORTAL_CONFIG as C } from "@/lib/google/config";

export const runtime = "nodejs";

/** Lists one folder. Clients can only open their own company folder and what is inside it. */
export async function GET(request: Request) {
  const user = await requireUser();
  if (!user) return json({ error: "Please sign in again." }, 401);
  const url = new URL(request.url);
  let folderId = url.searchParams.get("folder") || "";

  let rootId: string;
  if (user.kind === "client") {
    rootId = user.access.folderId;
  } else {
    const company = url.searchParams.get("company") || "";
    const id = (await activeCompanyFolders()).get(company);
    if (!id) return json({ error: "Company folder not found" }, 404);
    rootId = id;
  }
  if (!folderId) folderId = rootId;
  if (!(await isInside(folderId, rootId))) return json({ error: "Not found" }, 404);

  const [folder, items] = await Promise.all([getFile(folderId), listChildren(folderId)]);
  // Breadcrumb from the company folder down to this folder.
  const trail: { id: string; name: string }[] = [];
  let cursor: string | undefined = folderId;
  while (cursor) {
    const f: FileInfo = cursor === folderId ? folder : await getFile(cursor);
    trail.unshift({ id: f.id, name: f.name });
    if (f.id === rootId) break;
    cursor = f.parents?.[0];
  }
  return json({
    folder: { id: folder.id, name: folder.name },
    trail,
    uploadsFolderName: C.uploadsFolder,
    items: items.filter((i) => !i.name.startsWith("_")),
  });
}
