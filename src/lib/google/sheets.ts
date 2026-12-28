import "server-only";
import { createSpreadsheet, findSpreadsheet } from "./drive";
import { googleFetch } from "./token";

const API = "https://sheets.googleapis.com/v4/spreadsheets";
const ids = new Map<string, string>();

/** Finds the staff-owned sheet in the Shared Drive (or creates it with a header row). */
export async function sheetId(name: string, header: string[]): Promise<string> {
  const cached = ids.get(name);
  if (cached) return cached;
  let id = await findSpreadsheet(name);
  if (!id) {
    id = await createSpreadsheet(name);
    await writeRow(id, 1, header);
  }
  ids.set(name, id);
  return id;
}

export async function readRows(id: string): Promise<string[][]> {
  const res = await googleFetch(`${API}/${id}/values/A1:Z5000?majorDimension=ROWS`);
  return (((await res.json()) as { values?: string[][] }).values || []).map((row) => row.map((cell) => String(cell ?? "")));
}

export async function appendRow(id: string, row: string[]) {
  await googleFetch(`${API}/${id}/values/A1:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ values: [row] }),
  });
}

/** rowNumber is 1-based, as shown in the sheet. */
export async function writeRow(id: string, rowNumber: number, row: string[]) {
  await googleFetch(`${API}/${id}/values/A${rowNumber}?valueInputOption=RAW`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ values: [row] }),
  });
}
