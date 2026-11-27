import { test, expect, request as playwrightRequest } from "@playwright/test";
import { AUTH_STATE_PATHS, TEST_BASE_URL } from "./helpers/env";
import { getAccount } from "./helpers/auth";
import { createDisposableDocument, getAuditCountByAction, getDocumentStatus, getSeededPortalState } from "./helpers/db";

test.describe("staff and admin portal", () => {
  test("redirects staff from /portal to /portal/admin", async ({ browser }) => {
    const context = await browser.newContext({ storageState: AUTH_STATE_PATHS.staff });
    const page = await context.newPage();

    await page.goto("/portal", { waitUntil: "networkidle" });
    await expect(page).toHaveURL(/\/portal\/admin$/);
    await expect(page.getByRole("heading", { name: "Document explorer" })).toBeVisible();

    await context.close();
  });

  test.describe.configure({ mode: "serial" });
  test.use({ storageState: AUTH_STATE_PATHS.admin });

  test("loads the admin overview and audit trail", async ({ page }) => {
    await page.goto("/portal/admin", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Document explorer" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Clients" })).toBeVisible();

    await page.goto("/portal/admin/audit", { waitUntil: "networkidle" });
    await expect(page.getByRole("heading", { name: "Audit trail" })).toBeVisible();
  });

  test("keeps the client detail layout inside the portal frame at desktop widths", async ({ page }) => {
    const seededState = await getSeededPortalState();

    await page.setViewportSize({ width: 1365, height: 900 });
    await page.goto(`/portal/admin/clients/${seededState.client1.clientId}`, { waitUntil: "networkidle" });

    await expect(page.getByRole("heading", { name: "Client files" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Request a document" })).toBeVisible();

    const pageWidth = await page.evaluate(() => ({
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    expect(pageWidth.scrollWidth).toBe(pageWidth.clientWidth);

    const workspace = page.getByTestId("client-detail-workspace");
    const portalFrame = page.locator("main > div > div").first();
    const clientFilesCard = page.locator("section").filter({ has: page.getByRole("heading", { name: "Client files" }) }).first();
    const requestCard = page.locator("section").filter({ has: page.getByRole("heading", { name: "Request a document" }) }).first();
    const pendingRequestsSection = page.locator("section").filter({ has: page.getByRole("heading", { name: "Pending requests" }) }).first();

    const [workspaceBox, portalFrameBox, clientFilesCardBox, requestCardBox, pendingRequestsBox] = await Promise.all([
      workspace.boundingBox(),
      portalFrame.boundingBox(),
      clientFilesCard.boundingBox(),
      requestCard.boundingBox(),
      pendingRequestsSection.boundingBox(),
    ]);

    expect(workspaceBox).not.toBeNull();
    expect(portalFrameBox).not.toBeNull();
    expect(clientFilesCardBox).not.toBeNull();
    expect(requestCardBox).not.toBeNull();
    expect(pendingRequestsBox).not.toBeNull();

    expect(clientFilesCardBox!.x).toBeGreaterThanOrEqual(portalFrameBox!.x);
    expect(clientFilesCardBox!.x + clientFilesCardBox!.width).toBeLessThanOrEqual(portalFrameBox!.x + portalFrameBox!.width);
    expect(requestCardBox!.x).toBeGreaterThanOrEqual(portalFrameBox!.x);
    expect(requestCardBox!.x + requestCardBox!.width).toBeLessThanOrEqual(portalFrameBox!.x + portalFrameBox!.width);
    expect(pendingRequestsBox!.x).toBeGreaterThanOrEqual(portalFrameBox!.x);
    expect(pendingRequestsBox!.x + pendingRequestsBox!.width).toBeLessThanOrEqual(portalFrameBox!.x + portalFrameBox!.width);
    expect(requestCardBox!.y + requestCardBox!.height).toBeLessThanOrEqual(workspaceBox!.y + workspaceBox!.height);
    expect(pendingRequestsBox!.y + pendingRequestsBox!.height).toBeLessThanOrEqual(workspaceBox!.y + workspaceBox!.height);

    const fileScrollRegion = page.getByTestId("client-files-scroll-region");
    const requestFormScrollRegion = page.getByTestId("request-form-scroll-region");
    const pendingScrollRegion = page.getByTestId("pending-requests-scroll-region");
    const fileSearchInput = page.getByPlaceholder("Filename");
    const fileHeaderRow = page.getByTestId("client-files-header");
    const requestFormButton = page.getByRole("button", { name: "Create request" });

    const [fileScrollMetrics, pendingScrollMetrics, fileScrollStyles, requestFormStyles, fileSearchBoxBefore, fileHeaderBoxBefore, requestFormButtonBoxBefore] =
      await Promise.all([
        fileScrollRegion.evaluate((node) => ({
          clientHeight: node.clientHeight,
          scrollHeight: node.scrollHeight,
        })),
        pendingScrollRegion.evaluate((node) => ({
          clientHeight: node.clientHeight,
          scrollHeight: node.scrollHeight,
        })),
        fileScrollRegion.evaluate((node) => {
          const styles = window.getComputedStyle(node);
          return { overflowY: styles.overflowY };
        }),
        requestFormScrollRegion.evaluate((node) => {
          const styles = window.getComputedStyle(node);
          return { overflowY: styles.overflowY };
        }),
        fileSearchInput.boundingBox(),
        fileHeaderRow.boundingBox(),
        requestFormButton.boundingBox(),
      ]);

    expect(fileScrollStyles.overflowY).toBe("auto");
    expect(pendingScrollMetrics.scrollHeight).toBeGreaterThan(pendingScrollMetrics.clientHeight);
    expect(requestFormStyles.overflowY).toBe("auto");
    expect(fileSearchBoxBefore).not.toBeNull();
    expect(fileHeaderBoxBefore).not.toBeNull();
    expect(requestFormButtonBoxBefore).not.toBeNull();

    if (fileScrollMetrics.scrollHeight > fileScrollMetrics.clientHeight) {
      await fileScrollRegion.evaluate((node) => {
        node.scrollTop = 240;
      });
    }
    await pendingScrollRegion.evaluate((node) => {
      node.scrollTop = 240;
    });

    const [fileSearchBoxAfter, fileHeaderBoxAfter, requestFormButtonBoxAfter] = await Promise.all([
      fileSearchInput.boundingBox(),
      fileHeaderRow.boundingBox(),
      requestFormButton.boundingBox(),
    ]);

    expect(fileSearchBoxAfter).not.toBeNull();
    expect(fileHeaderBoxAfter).not.toBeNull();
    expect(requestFormButtonBoxAfter).not.toBeNull();
    expect(fileSearchBoxAfter!.y).toBeCloseTo(fileSearchBoxBefore!.y, 0);
    expect(fileHeaderBoxAfter!.y).toBeCloseTo(fileHeaderBoxBefore!.y, 0);
    expect(requestFormButtonBoxAfter!.y).toBeCloseTo(requestFormButtonBoxBefore!.y, 0);

    const firstDocumentRow = clientFilesCard.locator(".divide-y > div").first();
    const rowBoxes = await firstDocumentRow.evaluate((node) =>
      Array.from(node.children).map((child) => {
        const rect = child.getBoundingClientRect();
        return {
          bottom: rect.bottom,
          left: rect.left,
          right: rect.right,
          top: rect.top,
        };
      }),
    );

    expect(rowBoxes[2].right).toBeLessThanOrEqual(rowBoxes[3].left);
  });

  test("creates a document request from the admin client detail view", async ({ page }) => {
    const seededState = await getSeededPortalState();
    const beforeCount = await getAuditCountByAction("request_created");

    await page.goto(`/portal/admin/clients/${seededState.client1.clientId}`, { waitUntil: "networkidle" });
    await page.getByLabel("Category").last().selectOption("other");
    await page.getByLabel("Message").fill("Please upload an updated supporting document.");
    await page.getByRole("button", { name: "Create request" }).click();
    await expect(page.getByText("Document request created and client notification sent.")).toBeVisible();

    const afterCount = await getAuditCountByAction("request_created");
    expect(afterCount).toBeGreaterThanOrEqual(beforeCount + 1);
  });

  test("deletes a client document and persists deleted status", async () => {
    const seededState = await getSeededPortalState();
    const documentId = await createDisposableDocument(seededState.client1.clientId, getAccount("admin").id);
    const deleteAuditBefore = await getAuditCountByAction("delete", documentId);
    const adminRequest = await playwrightRequest.newContext({
      baseURL: TEST_BASE_URL,
      storageState: AUTH_STATE_PATHS.admin,
    });
    const response = await adminRequest.delete(`/api/documents/delete/${documentId}`);
    expect(response.ok()).toBeTruthy();

    await expect.poll(() => getDocumentStatus(documentId)).toBe("deleted");

    await expect.poll(() => getAuditCountByAction("delete", documentId)).toBeGreaterThanOrEqual(
      deleteAuditBefore + 1,
    );
    await adminRequest.dispose();
  });
});
