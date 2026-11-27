import { randomUUID } from "node:crypto";
import { test, expect, request as playwrightRequest } from "@playwright/test";
import { TEST_ACCOUNTS } from "../../scripts/portal-test-fixtures.mjs";
import { AUTH_STATE_PATHS, TEST_BASE_URL } from "./helpers/env";
import { fetchPasswordSession, getAccount } from "./helpers/auth";
import {
  createServiceRoleClient,
  createUserScopedClient,
  getDocumentStorageReference,
  getSeededPortalState,
} from "./helpers/db";

test.describe("security regressions", () => {
  test("blocks unauthenticated and client access to admin and mutation routes", async ({ request }) => {
    const anonymousAdmin = await request.get("/api/admin/clients");
    const anonymousDelete = await request.delete("/api/documents/delete/nonexistent");
    expect(anonymousAdmin.status()).toBe(401);
    expect(anonymousDelete.status()).toBe(401);

    const clientRequest = await playwrightRequest.newContext({
      baseURL: TEST_BASE_URL,
      storageState: AUTH_STATE_PATHS.client1,
    });

    expect((await clientRequest.get("/api/admin/clients")).status()).toBe(403);
    expect((await clientRequest.get("/api/admin/audit")).status()).toBe(403);
    expect(
      (
        await clientRequest.post("/api/documents/request", {
          data: { category: "other", clientId: "20000000-0000-0000-0000-000000000001" },
        })
      ).status(),
    ).toBe(403);
    expect((await clientRequest.delete("/api/documents/delete/nonexistent")).status()).toBe(403);

    await clientRequest.dispose();
  });

  test("prevents direct object access to another client's document", async () => {
    const seededState = await getSeededPortalState();
    const clientRequest = await playwrightRequest.newContext({
      baseURL: TEST_BASE_URL,
      storageState: AUTH_STATE_PATHS.client1,
    });

    const response = await clientRequest.get(`/api/documents/download/${seededState.client2.documentId}`);
    expect(response.status()).toBe(404);

    await clientRequest.dispose();
  });

  test("RLS rejects client document rows that point outside their own storage prefix", async () => {
    const seededState = await getSeededPortalState();
    const client1 = getAccount("client1");
    const foreignObject = await getDocumentStorageReference(seededState.client2.documentId);
    const supabase = await createUserScopedClient(client1.email);

    const baseRow = {
      category: "other" as const,
      client_id: seededState.client1.clientId,
      filename: "forged.docx",
      id: randomUUID(),
      mime_type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      original_filename: "forged.docx",
      storage_bucket: "portal-documents",
      storage_path: foreignObject.storage_path,
      storage_provider: "supabase" as const,
      uploaded_by: client1.id,
    };

    // Deliberately malformed rows, so they are typed loosely rather than as documents inserts.
    const forgedRows: Record<string, unknown>[] = [
      baseRow,
      { ...baseRow, id: randomUUID(), storage_path: `client/${seededState.client1.clientId}/../${foreignObject.storage_path}` },
      { ...baseRow, id: randomUUID(), storage_bucket: "some-other-bucket", storage_path: `client/${seededState.client1.clientId}/x.docx` },
      { ...baseRow, id: randomUUID(), gdrive_file_id: "any-drive-file", storage_path: null, storage_provider: "google_drive" as const },
      { ...baseRow, id: randomUUID(), status: "reviewed" as const, storage_path: `client/${seededState.client1.clientId}/x.docx` },
    ];

    for (const row of forgedRows) {
      const { error } = await supabase.from("documents").insert(row);
      expect(error?.code, `expected RLS rejection for ${JSON.stringify(row)}`).toBe("42501");
    }
  });

  test("RLS rejects client audit rows for other users, clients, or documents", async () => {
    const seededState = await getSeededPortalState();
    const client1 = getAccount("client1");
    const client2 = getAccount("client2");
    const supabase = await createUserScopedClient(client1.email);

    const forgedAuditRows: Record<string, unknown>[] = [
      { action: "download" as const, client_id: seededState.client1.clientId, user_id: client2.id },
      { action: "download" as const, client_id: seededState.client2.clientId, user_id: client1.id },
      {
        action: "download" as const,
        client_id: seededState.client1.clientId,
        document_id: seededState.client2.documentId,
        user_id: client1.id,
      },
      { action: "delete" as const, client_id: seededState.client1.clientId, user_id: client1.id },
    ];

    for (const row of forgedAuditRows) {
      const { error } = await supabase.from("audit_trail").insert(row);
      expect(error?.code, `expected RLS rejection for ${JSON.stringify(row)}`).toBe("42501");
    }
  });

  test("download route refuses rows whose storage path belongs to another client", async () => {
    const seededState = await getSeededPortalState();
    const foreignObject = await getDocumentStorageReference(seededState.client2.documentId);
    const admin = createServiceRoleClient();
    const forgedId = randomUUID();

    // Simulates a row that slipped past RLS (e.g. created by staff or a future code path).
    const { error: insertError } = await admin.from("documents").insert({
      category: "other",
      client_id: seededState.client1.clientId,
      filename: "forged.docx",
      id: forgedId,
      original_filename: "forged.docx",
      storage_bucket: foreignObject.storage_bucket,
      storage_path: foreignObject.storage_path,
      storage_provider: "supabase",
      uploaded_by: getAccount("staff").id,
    });
    expect(insertError).toBeNull();

    const clientRequest = await playwrightRequest.newContext({
      baseURL: TEST_BASE_URL,
      storageState: AUTH_STATE_PATHS.client1,
    });

    try {
      const response = await clientRequest.get(`/api/documents/download/${forgedId}`);
      expect(response.ok()).toBe(false);
    } finally {
      await clientRequest.dispose();
      await admin.from("documents").delete().eq("id", forgedId);
    }
  });

  test("rejects invalid upload sign requests", async () => {
    const clientRequest = await playwrightRequest.newContext({
      baseURL: TEST_BASE_URL,
      storageState: AUTH_STATE_PATHS.client1,
    });
    const valid = { category: "other", filename: "ok.pdf", mimeType: "application/pdf", size: 1024 };

    try {
      for (const data of [
        { ...valid, category: "nope" },
        { ...valid, filename: "notes.txt", mimeType: "text/plain" },
        { ...valid, size: 25 * 1024 * 1024 + 1 },
        { ...valid, size: 0 },
      ]) {
        const response = await clientRequest.post("/api/documents/upload/sign", { data });
        expect(response.status(), JSON.stringify(data)).toBe(400);
      }
    } finally {
      await clientRequest.dispose();
    }
  });

  test("finalize refuses storage paths outside the caller's own client prefix", async () => {
    const seededState = await getSeededPortalState();
    const foreignObject = await getDocumentStorageReference(seededState.client2.documentId);
    const clientRequest = await playwrightRequest.newContext({
      baseURL: TEST_BASE_URL,
      storageState: AUTH_STATE_PATHS.client1,
    });
    const foreignFilename = foreignObject.storage_path!.split("/").pop()!.replace(/^[0-9a-f-]{36}-/, "");
    const ownPrefix = `client/${seededState.client1.clientId}/${new Date().getFullYear()}/other`;

    try {
      for (const storagePath of [
        foreignObject.storage_path,
        `${ownPrefix}/../../../${foreignObject.storage_path}`,
        `${ownPrefix}/${randomUUID()}-${foreignFilename}`,
      ]) {
        const response = await clientRequest.post("/api/documents/upload", {
          data: { originalFilename: foreignFilename, storagePath },
        });
        expect(response.status(), storagePath!).toBe(400);
      }
    } finally {
      await clientRequest.dispose();
    }
  });

  test("direct-to-storage upload accepts files over the 4.5 MB function body limit and ignores replays", async () => {
    const clientRequest = await playwrightRequest.newContext({
      baseURL: TEST_BASE_URL,
      storageState: AUTH_STATE_PATHS.client1,
    });
    const filename = `large-${randomUUID()}.pdf`;
    const bytes = Buffer.alloc(6 * 1024 * 1024, 37);

    try {
      const signResponse = await clientRequest.post("/api/documents/upload/sign", {
        data: { category: "other", filename, mimeType: "application/pdf", size: bytes.length },
      });
      expect(signResponse.ok()).toBe(true);
      const { storagePath, uploadUrl } = (await signResponse.json()) as { storagePath: string; uploadUrl: string };

      const form = new FormData();
      form.append("cacheControl", "3600");
      form.append("", new Blob([bytes], { type: "application/pdf" }), filename);
      const putResponse = await fetch(uploadUrl, { body: form, headers: { "x-upsert": "false" }, method: "PUT" });
      expect(putResponse.ok).toBe(true);

      const finalize = () =>
        clientRequest.post("/api/documents/upload", { data: { originalFilename: filename, storagePath } });
      expect((await finalize()).ok()).toBe(true);
      // Replaying finalize must not delete the object that now backs a document row.
      expect((await finalize()).status()).toBe(409);

      const admin = createServiceRoleClient();
      const { data: stored } = await admin.storage.from("portal-documents").info(storagePath);
      expect(stored?.size).toBe(bytes.length);

      const { data: row } = await admin
        .from("documents")
        .select("id, file_size, mime_type")
        .eq("storage_path", storagePath)
        .single();
      expect(row?.file_size).toBe(bytes.length);
      expect(row?.mime_type).toBe("application/pdf");

      const download = await clientRequest.get(`/api/documents/download/${row!.id}`);
      expect(download.ok()).toBe(true);
      expect((await download.body()).length).toBe(bytes.length);
    } finally {
      await clientRequest.dispose();
    }
  });

  test("sanitizes unsafe auth callback next targets", async ({ page }) => {
    const clientEmail = TEST_ACCOUNTS.find((account) => account.email === "amelia@lioncity.test")!.email;
    const session = await fetchPasswordSession(clientEmail);

    await page.goto(
      `/auth/callback?next=${encodeURIComponent("//evil.example")}` +
        `#access_token=${encodeURIComponent(session.access_token)}&refresh_token=${encodeURIComponent(session.refresh_token)}`,
      { waitUntil: "networkidle" },
    );
    await expect(page).toHaveURL(/\/portal$/);

    const secondSession = await fetchPasswordSession(clientEmail);
    await page.goto(
      `/auth/callback?next=${encodeURIComponent("https://evil.example")}` +
        `#access_token=${encodeURIComponent(secondSession.access_token)}&refresh_token=${encodeURIComponent(secondSession.refresh_token)}`,
      { waitUntil: "networkidle" },
    );
    await expect(page).toHaveURL(/\/portal$/);
  });
});
