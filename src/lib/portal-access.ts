import "server-only";
import { PORTAL_CONFIG as C } from "@/lib/google/config";
import { activeCompanyFolders } from "@/lib/google/drive";
import { appendRow, readRows, sheetId, writeRow } from "@/lib/google/sheets";

/*
 * Who may see which company lives in one Google Sheet in the Shared Drive ("_Portal access"),
 * so staff can review or change it in Drive. Columns: Email | Company folder | Status | Login created | Notes
 */
export const ACCESS_HEADER = ["Email", "Company folder", "Status", "Login created", "Notes"];
export const ACTIVITY_HEADER = ["Time (UTC)", "Email", "Role", "Action", "Item", "Item ID", "IP"];

export type AccessRow = { row: number; email: string; company: string; status: string; loginCreated: string; notes: string };

let cache: { at: number; rows: AccessRow[] } | null = null;

export async function accessRows(fresh = false): Promise<AccessRow[]> {
  if (!fresh && cache && Date.now() - cache.at < 60_000) return cache.rows;
  const id = await sheetId(C.accessSheetName, ACCESS_HEADER);
  const rows = (await readRows(id))
    .slice(1)
    .map((r, i) => ({
      row: i + 2,
      email: (r[0] || "").trim().toLowerCase(),
      company: (r[1] || "").trim(),
      status: (r[2] || "").trim(),
      loginCreated: (r[3] || "").trim(),
      notes: (r[4] || "").trim(),
    }))
    .filter((r) => r.email.includes("@"));
  cache = { at: Date.now(), rows };
  return rows;
}

export function forgetAccess() {
  cache = null;
}

export type ClientAccess = { email: string; company: string; folderId: string };

/** The company folder a client may open — only for Active rows whose folder exists under Clients/. */
export async function clientAccess(email: string): Promise<ClientAccess | null> {
  const row = (await accessRows()).find((r) => r.email === email.toLowerCase() && r.status.toLowerCase() === "active");
  if (!row) return null;
  const folderId = (await activeCompanyFolders()).get(row.company);
  return folderId ? { email: row.email, company: row.company, folderId } : null;
}

export async function addAccess(email: string, company: string, notes = "") {
  const id = await sheetId(C.accessSheetName, ACCESS_HEADER);
  await appendRow(id, [email.toLowerCase(), company, "Active", "", notes]);
  forgetAccess();
}

export async function updateAccess(row: AccessRow) {
  const id = await sheetId(C.accessSheetName, ACCESS_HEADER);
  await writeRow(id, row.row, [row.email, row.company, row.status, row.loginCreated, row.notes]);
  forgetAccess();
}

/** Never blocks the user's action: a logging failure is reported to the server log only. */
export async function logActivity(entry: { email: string; role: string; action: string; item?: string; itemId?: string; ip?: string }) {
  try {
    const id = await sheetId(C.activitySheetName, ACTIVITY_HEADER);
    await appendRow(id, [new Date().toISOString(), entry.email, entry.role, entry.action, entry.item || "", entry.itemId || "", entry.ip || ""]);
  } catch (error) {
    console.error("[portal] activity log failed", error);
  }
}
