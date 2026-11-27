import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

export const LOCAL_SUPABASE_URL = "http://127.0.0.1:54321";
export const LOCAL_STUDIO_URL = "http://127.0.0.1:54323";
export const LOCAL_INBUCKET_URL = "http://127.0.0.1:54324";
export const LOCAL_APP_URL = "http://127.0.0.1:3000";
export const PORTAL_BUCKET = "portal-documents";
export const TEST_PASSWORD = "BrindavanTest123!";
export const DOCX_MIME_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export const DOWNLOADS_MANIFEST_PATH = path.join(process.cwd(), "src/data/download-items.json");
export const PUBLIC_DOWNLOADS_DIR = path.join(process.cwd(), "public/downloads");

export const TEST_ACCOUNTS = [
  {
    email: "admin@local.brindavan.test",
    fullName: "Meera Raman",
    id: "10000000-0000-0000-0000-000000000001",
    label: "Admin",
    role: "admin",
  },
  {
    email: "sasha.staff@local.brindavan.test",
    fullName: "Sasha Menon",
    id: "10000000-0000-0000-0000-000000000002",
    label: "Staff 1",
    role: "staff",
  },
  {
    email: "ryan.staff@local.brindavan.test",
    fullName: "Ryan Tan",
    id: "10000000-0000-0000-0000-000000000003",
    label: "Staff 2",
    role: "staff",
  },
  {
    clientId: "20000000-0000-0000-0000-000000000001",
    email: "amelia@lioncity.test",
    fullName: "Amelia Ong",
    id: "10000000-0000-0000-0000-000000000011",
    label: "Client 1",
    role: "client",
  },
  {
    clientId: "20000000-0000-0000-0000-000000000002",
    email: "finance@marinaretail.test",
    fullName: "Benjamin Yeo",
    id: "10000000-0000-0000-0000-000000000012",
    label: "Client 2",
    role: "client",
  },
  {
    clientId: "20000000-0000-0000-0000-000000000003",
    email: "founder@orchidtech.test",
    fullName: "Charlotte Lim",
    id: "10000000-0000-0000-0000-000000000013",
    label: "Client 3",
    role: "client",
  },
  {
    clientId: "20000000-0000-0000-0000-000000000004",
    email: "ops@straitslabs.test",
    fullName: "Daniel Koh",
    id: "10000000-0000-0000-0000-000000000014",
    label: "Client 4",
    role: "client",
  },
  {
    clientId: "20000000-0000-0000-0000-000000000004",
    email: "accounts@straitslabs.test",
    fullName: "Evelyn Ng",
    id: "10000000-0000-0000-0000-000000000015",
    label: "Client 4 Finance",
    role: "client",
  },
];

export function loadDownloadItems() {
  return JSON.parse(fs.readFileSync(DOWNLOADS_MANIFEST_PATH, "utf8"));
}

export function getDownloadAssetPath(filename) {
  return path.join(PUBLIC_DOWNLOADS_DIR, filename);
}

export function parseSupabaseStatusEnv(output) {
  const values = {};

  for (const line of output.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed) {
      continue;
    }

    const normalized = trimmed.startsWith("export ") ? trimmed.slice(7) : trimmed;
    const separatorIndex = normalized.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = normalized.slice(0, separatorIndex);
    let value = normalized.slice(separatorIndex + 1);

    if ((value.startsWith("\"") && value.endsWith("\"")) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    values[key] = value;
  }

  return values;
}

export function getLocalSupabaseEnv() {
  const output = execFileSync("supabase", ["status", "-o", "env"], {
    cwd: process.cwd(),
    encoding: "utf8",
  });
  const values = parseSupabaseStatusEnv(output);

  return {
    anonKey: values.ANON_KEY,
    serviceRoleKey: values.SERVICE_ROLE_KEY,
    studioUrl: values.STUDIO_URL || LOCAL_STUDIO_URL,
    apiUrl: values.API_URL || LOCAL_SUPABASE_URL,
    inbucketUrl: LOCAL_INBUCKET_URL,
  };
}

export function formatAccountLines() {
  return TEST_ACCOUNTS.map((account) => {
    const scope = account.role === "client" ? `client ${account.clientId}` : account.role;
    return `${account.label}: ${account.email} (${scope})`;
  });
}
