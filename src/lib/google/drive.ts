import "server-only";
import { PORTAL_CONFIG as C } from "./config";
import { googleFetch } from "./token";

const API = "https://www.googleapis.com/drive/v3";
const FOLDER = "application/vnd.google-apps.folder";
const ALL = "supportsAllDrives=true&includeItemsFromAllDrives=true";

export type DriveItem = {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  modifiedTime: string;
  isFolder: boolean;
};

type RawFile = { id: string; name: string; mimeType: string; size?: string; modifiedTime?: string; parents?: string[] };

const toItem = (f: RawFile): DriveItem => ({
  id: f.id,
  name: f.name,
  mimeType: f.mimeType,
  size: Number(f.size || 0),
  modifiedTime: f.modifiedTime || "",
  isFolder: f.mimeType === FOLDER,
});

const q = (value: string) => value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");

let driveIdCache: { id: string; at: number } | null = null;
export async function sharedDriveId(): Promise<string> {
  if (driveIdCache && Date.now() - driveIdCache.at < 3600_000) return driveIdCache.id;
  const res = await googleFetch(`${API}/drives?pageSize=10&q=${encodeURIComponent(`name = '${q(C.sharedDriveName)}'`)}`);
  const { drives } = (await res.json()) as { drives?: { id: string }[] };
  if (!drives?.length) throw new Error(`Shared drive "${C.sharedDriveName}" is not shared with the portal account`);
  driveIdCache = { id: drives[0].id, at: Date.now() };
  return drives[0].id;
}

async function search(query: string, fields = "id,name,mimeType,size,modifiedTime,parents"): Promise<RawFile[]> {
  const driveId = await sharedDriveId();
  const out: RawFile[] = [];
  let pageToken = "";
  do {
    const url =
      `${API}/files?${ALL}&corpora=drive&driveId=${driveId}&pageSize=1000&orderBy=folder,name_natural` +
      `&fields=${encodeURIComponent(`nextPageToken,files(${fields})`)}&q=${encodeURIComponent(query)}` +
      (pageToken ? `&pageToken=${pageToken}` : "");
    const json = (await (await googleFetch(url)).json()) as { files?: RawFile[]; nextPageToken?: string };
    out.push(...(json.files || []));
    pageToken = json.nextPageToken || "";
  } while (pageToken);
  return out;
}

export async function listChildren(folderId: string): Promise<DriveItem[]> {
  return (await search(`'${q(folderId)}' in parents and trashed = false`)).map(toItem);
}

export async function findChild(parentId: string, name: string, foldersOnly = false): Promise<DriveItem | null> {
  const typeClause = foldersOnly ? ` and mimeType = '${FOLDER}'` : "";
  const found = await search(`'${q(parentId)}' in parents and name = '${q(name)}' and trashed = false${typeClause}`);
  return found.length ? toItem(found[0]) : null;
}

export async function ensureFolder(parentId: string, name: string): Promise<string> {
  const existing = await findChild(parentId, name, true);
  if (existing) return existing.id;
  const res = await googleFetch(`${API}/files?supportsAllDrives=true&fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, mimeType: FOLDER, parents: [parentId] }),
  });
  return ((await res.json()) as { id: string }).id;
}

export async function getFile(fileId: string): Promise<RawFile & { driveId?: string }> {
  const res = await googleFetch(`${API}/files/${encodeURIComponent(fileId)}?supportsAllDrives=true&fields=id,name,mimeType,size,modifiedTime,parents,driveId,trashed`);
  return (await res.json()) as RawFile & { driveId?: string };
}

/** True when `fileId` is `ancestorId` itself or sits somewhere below it. Shared-drive items have one parent. */
export async function isInside(fileId: string, ancestorId: string): Promise<boolean> {
  let current = fileId;
  for (let depth = 0; depth < 25; depth++) {
    if (current === ancestorId) return true;
    const file = await getFile(current);
    const parent = file.parents?.[0];
    if (!parent) return false;
    current = parent;
  }
  return false;
}

let topFolders: { at: number; map: Map<string, string> } | null = null;
/** Company folders under Clients/ (active) — name → folder id. Cached for 5 minutes. */
export async function activeCompanyFolders(): Promise<Map<string, string>> {
  if (topFolders && Date.now() - topFolders.at < 300_000) return topFolders.map;
  const driveId = await sharedDriveId();
  const clients = await findChild(driveId, C.activeFolder, true);
  const map = new Map<string, string>();
  if (clients) for (const item of await listChildren(clients.id)) if (item.isFolder) map.set(item.name, item.id);
  topFolders = { at: Date.now(), map };
  return map;
}
export function forgetCompanyFolders() {
  topFolders = null;
}

export async function downloadResponse(file: RawFile): Promise<Response> {
  const isGoogleDoc = file.mimeType.startsWith("application/vnd.google-apps.");
  const url = isGoogleDoc
    ? `${API}/files/${encodeURIComponent(file.id)}/export?mimeType=application/pdf`
    : `${API}/files/${encodeURIComponent(file.id)}?alt=media&supportsAllDrives=true`;
  return googleFetch(url);
}

/** Starts a resumable upload the browser finishes itself, so large files never pass through our server. */
export async function createUploadSession(opts: { parentId: string; name: string; mimeType: string; size: number; origin: string; description: string }) {
  const res = await googleFetch(`https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&supportsAllDrives=true&fields=id,name,size`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json; charset=UTF-8",
      "X-Upload-Content-Type": opts.mimeType || "application/octet-stream",
      "X-Upload-Content-Length": String(opts.size),
      Origin: opts.origin,
    },
    body: JSON.stringify({ name: opts.name, parents: [opts.parentId], description: opts.description }),
  });
  const location = res.headers.get("location");
  if (!location) throw new Error("Drive did not return an upload address");
  return location;
}

export async function createSpreadsheet(name: string): Promise<string> {
  const driveId = await sharedDriveId();
  const res = await googleFetch(`${API}/files?supportsAllDrives=true&fields=id`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, mimeType: "application/vnd.google-apps.spreadsheet", parents: [driveId] }),
  });
  return ((await res.json()) as { id: string }).id;
}

export async function findSpreadsheet(name: string): Promise<string | null> {
  const driveId = await sharedDriveId();
  const found = await search(`'${driveId}' in parents and name = '${q(name)}' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false`, "id,name,createdTime");
  return found[0]?.id ?? null;
}
