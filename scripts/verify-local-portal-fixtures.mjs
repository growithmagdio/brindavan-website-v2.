import { createClient } from "@supabase/supabase-js";
import { PORTAL_BUCKET, TEST_ACCOUNTS, getLocalSupabaseEnv } from "./portal-test-fixtures.mjs";

async function main() {
  const env = getLocalSupabaseEnv();

  if (!env.apiUrl || !env.serviceRoleKey) {
    throw new Error("Unable to resolve local Supabase API URL or service role key from `supabase status -o env`.");
  }

  const adminClient = createClient(env.apiUrl, env.serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const { data: authUsers, error: authError } = await adminClient.auth.admin.listUsers({
    page: 1,
    perPage: 50,
  });

  if (authError) {
    throw authError;
  }

  if ((authUsers?.users || []).length < TEST_ACCOUNTS.length) {
    throw new Error(`Expected at least ${TEST_ACCOUNTS.length} auth users, found ${(authUsers?.users || []).length}.`);
  }

  const [
    clientsResult,
    usersResult,
    documentsResult,
    requestsResult,
    auditResult,
    legacyResult,
  ] = await Promise.all([
    adminClient.from("clients").select("id", { count: "exact", head: true }),
    adminClient.from("users").select("id", { count: "exact", head: true }),
    adminClient.from("documents").select("id, original_filename, storage_bucket, storage_path, storage_provider, status"),
    adminClient.from("document_requests").select("id, fulfilled"),
    adminClient.from("audit_trail").select("id", { count: "exact", head: true }),
    adminClient
      .from("documents")
      .select("id")
      .eq("storage_provider", "google_drive")
      .not("gdrive_file_id", "is", null)
      .eq("status", "deleted"),
  ]);

  if (clientsResult.error || usersResult.error || documentsResult.error || requestsResult.error || auditResult.error || legacyResult.error) {
    throw (
      clientsResult.error ||
      usersResult.error ||
      documentsResult.error ||
      requestsResult.error ||
      auditResult.error ||
      legacyResult.error
    );
  }

  if (clientsResult.count !== 4) {
    throw new Error(`Expected 4 clients, found ${clientsResult.count}.`);
  }

  if ((usersResult.count || 0) < TEST_ACCOUNTS.length) {
    throw new Error(`Expected at least ${TEST_ACCOUNTS.length} portal users, found ${usersResult.count}.`);
  }

  const documents = documentsResult.data || [];
  if (documents.length !== 13) {
    throw new Error(`Expected 13 seeded documents, found ${documents.length}.`);
  }

  const pendingRequests = (requestsResult.data || []).filter((request) => !request.fulfilled);
  const fulfilledRequests = (requestsResult.data || []).filter((request) => request.fulfilled);

  if (pendingRequests.length !== 3 || fulfilledRequests.length !== 1) {
    throw new Error(`Expected 3 pending and 1 fulfilled request, found ${pendingRequests.length} pending and ${fulfilledRequests.length} fulfilled.`);
  }

  if ((auditResult.count || 0) < 10) {
    throw new Error(`Expected at least 10 audit events, found ${auditResult.count}.`);
  }

  if ((legacyResult.data || []).length !== 1) {
    throw new Error(`Expected exactly 1 deleted legacy Google document row, found ${(legacyResult.data || []).length}.`);
  }

  for (const document of documents.filter((row) => row.storage_provider === "supabase" && row.status !== "deleted")) {
    if (!document.storage_bucket || !document.storage_path) {
      throw new Error(`Missing storage reference on seeded document ${document.id}.`);
    }

    const { data, error } = await adminClient.storage.from(PORTAL_BUCKET).download(document.storage_path);
    if (error || !data) {
      throw new Error(`Unable to download seeded storage object for ${document.original_filename}: ${error?.message || "unknown error"}`);
    }
  }

  console.log("Verified local portal fixtures, auth users, seeded documents, storage objects, requests, and audit rows.");
}

main().catch((error) => {
  console.error("Local portal fixture verification failed.");
  console.error(error);
  process.exit(1);
});
