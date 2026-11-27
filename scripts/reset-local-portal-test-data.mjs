import { execFileSync } from "node:child_process";
import fs from "node:fs";
import { createClient } from "@supabase/supabase-js";
import {
  DOCX_MIME_TYPE,
  LOCAL_APP_URL,
  PORTAL_BUCKET,
  TEST_ACCOUNTS,
  TEST_PASSWORD,
  formatAccountLines,
  getDownloadAssetPath,
  getLocalSupabaseEnv,
} from "./portal-test-fixtures.mjs";

function run(command, args) {
  execFileSync(command, args, {
    cwd: process.cwd(),
    stdio: "inherit",
  });
}

async function ensureAuthUsers(adminClient) {
  for (const account of TEST_ACCOUNTS) {
    const { error } = await adminClient.auth.admin.createUser({
      id: account.id,
      email: account.email,
      email_confirm: true,
      password: TEST_PASSWORD,
      user_metadata: {
        full_name: account.fullName,
      },
    });

    if (error && !error.message.toLowerCase().includes("already")) {
      throw error;
    }
  }
}

async function uploadSeededObjects(adminClient) {
  const { data: documents, error } = await adminClient
    .from("documents")
    .select("id, original_filename, storage_bucket, storage_path, storage_provider, status")
    .eq("storage_provider", "supabase")
    .neq("status", "deleted")
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  for (const document of documents || []) {
    if (!document.storage_bucket || !document.storage_path) {
      throw new Error(`Missing storage reference for seeded document ${document.id}`);
    }

    const assetPath = getDownloadAssetPath(document.original_filename);
    const buffer = fs.readFileSync(assetPath);
    const { error: uploadError } = await adminClient.storage.from(document.storage_bucket).upload(document.storage_path, buffer, {
      contentType: DOCX_MIME_TYPE,
      upsert: true,
    });

    if (uploadError) {
      throw uploadError;
    }

    console.log(`${document.original_filename} -> ${document.storage_bucket}/${document.storage_path}`);
  }
}

// When a long-running local stack was started from another checkout with pinned
// service versions (supabase/.temp/*-version, storage-migration), a worktree
// without those pins resets storage to a schema the running storage-api rejects
// (every upload fails with 42P10). Fresh stacks (e.g. CI) need no pins, so warn
// rather than fail.
const VERSION_PINS = ["storage-migration", "storage-version", "gotrue-version", "postgres-version", "rest-version"];

function warnOnMissingVersionPins() {
  const missing = VERSION_PINS.filter((name) => !fs.existsSync(`supabase/.temp/${name}`));

  if (missing.length > 0 && !process.env.CI) {
    console.warn(
      `Warning: supabase/.temp/{${missing.join(",")}} not found. If the shared local stack was started from ` +
        "another checkout, copy those files from its supabase/.temp/ first (see docs/portal-handoff.md); " +
        "otherwise storage uploads may fail with 42P10 after this reset.",
    );
  }
}

async function main() {
  run("supabase", ["start"]);
  warnOnMissingVersionPins();
  run("supabase", ["db", "reset", "--yes"]);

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

  await ensureAuthUsers(adminClient);
  await uploadSeededObjects(adminClient);

  console.log("");
  console.log("Local portal test data is ready.");
  console.log(`Portal app: ${LOCAL_APP_URL}`);
  console.log(`Supabase Studio: ${env.studioUrl}`);
  console.log(`Inbucket: ${env.inbucketUrl}`);
  console.log(`Shared password for scripted auth checks: ${TEST_PASSWORD}`);
  console.log("Test accounts:");
  for (const line of formatAccountLines()) {
    console.log(`- ${line}`);
  }
}

main().catch((error) => {
  console.error("Failed to reset local portal test data.");
  console.error(error);
  process.exit(1);
});
