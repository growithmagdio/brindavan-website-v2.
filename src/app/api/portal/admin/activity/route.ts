import { PORTAL_CONFIG as C } from "@/lib/google/config";
import { sharedDriveId } from "@/lib/google/drive";
import { readRows, sheetId } from "@/lib/google/sheets";
import { json, requireUser } from "@/lib/portal-api";
import { ACCESS_HEADER, ACTIVITY_HEADER } from "@/lib/portal-access";

export const runtime = "nodejs";

/** Staff: the latest portal activity, plus links to the sheets and the Shared Drive. */
export async function GET() {
  const user = await requireUser("staff");
  if (!user) return json({ error: "Staff sign-in required" }, 401);
  const [activityId, accessId, driveId] = await Promise.all([
    sheetId(C.activitySheetName, ACTIVITY_HEADER),
    sheetId(C.accessSheetName, ACCESS_HEADER),
    sharedDriveId(),
  ]);
  const rows = (await readRows(activityId)).slice(1).reverse().slice(0, 60);
  return json({
    rows: rows.map((r) => ({ time: r[0] || "", email: r[1] || "", role: r[2] || "", action: r[3] || "", item: r[4] || "" })),
    links: {
      activity: `https://docs.google.com/spreadsheets/d/${activityId}`,
      access: `https://docs.google.com/spreadsheets/d/${accessId}`,
      drive: `https://drive.google.com/drive/folders/${driveId}`,
    },
  });
}
