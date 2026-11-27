import { test, expect, request as playwrightRequest } from "@playwright/test";
import { AUTH_STATE_PATHS, TEST_BASE_URL } from "./helpers/env";
import {
  ensureFileExists,
  getAuditCountByAction,
  getOpenRequestCount,
  getSeededPortalState,
  getUploadFixturePath,
} from "./helpers/db";

test.describe("client portal", () => {
  test.use({ storageState: AUTH_STATE_PATHS.client1 });

  test("shows client-only dashboard data", async ({ page }) => {
    await page.goto("/portal", { waitUntil: "networkidle" });
    await expect(page.getByText("Welcome back")).toBeVisible();
    await expect(page.getByRole("heading", { name: /Amelia Ong/i })).toBeVisible();
    await expect(page.getByText("Pending document requests")).toBeVisible();
  });

  test("filters the client document library", async ({ page }) => {
    await page.goto("/portal", { waitUntil: "networkidle" });
    const searchInput = page.getByPlaceholder("Search by filename");
    await searchInput.fill("KYC");
    await expect(page.getByText(/Customer KYC Form|KYC/i).first()).toBeVisible();
    await page.getByLabel("Category").last().selectOption("other");
    await page.getByLabel("Year").last().selectOption({ index: 1 });
  });

  test("uploads a valid document and fulfills the oldest matching request", async ({ page }) => {
    const seededState = await getSeededPortalState();
    const requestCountBefore = await getOpenRequestCount(seededState.client1.clientId);
    const uploadPath = ensureFileExists(getUploadFixturePath());

    await page.goto("/portal", { waitUntil: "networkidle" });

    if (seededState.client1.pendingRequestCategory) {
      await page.getByLabel("Category").first().selectOption(seededState.client1.pendingRequestCategory);
    }

    await page.locator('input[type="file"]').setInputFiles(uploadPath);
    await page.getByRole("button", { name: "Upload document" }).click();
    await expect(page.getByText("Document uploaded successfully.")).toBeVisible();

    const requestCountAfter = await getOpenRequestCount(seededState.client1.clientId);
    expect(requestCountAfter).toBeLessThan(requestCountBefore);
  });

  test("downloads an owned document and records an audit event", async () => {
    const seededState = await getSeededPortalState();
    const auditCountBefore = await getAuditCountByAction("download", seededState.client1.downloadDocumentId);
    const clientRequest = await playwrightRequest.newContext({
      baseURL: TEST_BASE_URL,
      storageState: AUTH_STATE_PATHS.client1,
    });
    const response = await clientRequest.get(`/api/documents/download/${seededState.client1.downloadDocumentId}`);
    expect(response.ok()).toBeTruthy();

    await expect
      .poll(() => getAuditCountByAction("download", seededState.client1.downloadDocumentId), { timeout: 10_000 })
      .toBeGreaterThanOrEqual(auditCountBefore + 1);
    await clientRequest.dispose();
  });
});
