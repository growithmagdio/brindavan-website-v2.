import { test } from "@playwright/test";
import { seedStorageState } from "./helpers/auth";

test("create authenticated storage states for seeded roles", async ({ browser }) => {
  for (const [role, expectedPath] of [
    ["admin", "/portal/admin"],
    ["staff", "/portal/admin"],
    ["client1", "/portal"],
    ["client2", "/portal"],
  ] as const) {
    const context = await browser.newContext();
    const page = await context.newPage();
    await seedStorageState(page, role, expectedPath);
    await context.close();
  }
});
