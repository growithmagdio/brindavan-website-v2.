import fs from "node:fs";
import path from "node:path";

export const TEST_BASE_URL = process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3000";
export const AUTH_DIR = path.join(process.cwd(), "playwright/.auth");
const ENV_FILE_PATH = path.join(process.cwd(), ".env.local");
export const AUTH_STATE_PATHS = {
  admin: path.join(AUTH_DIR, "admin.json"),
  client1: path.join(AUTH_DIR, "client1.json"),
  client2: path.join(AUTH_DIR, "client2.json"),
  staff: path.join(AUTH_DIR, "staff.json"),
} as const;

function getEnvFromFile(name: string) {
  if (!fs.existsSync(ENV_FILE_PATH)) {
    return undefined;
  }

  const envFile = fs.readFileSync(ENV_FILE_PATH, "utf8");

  for (const line of envFile.split(/\r?\n/)) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex);
    let value = trimmed.slice(separatorIndex + 1);

    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }

    if (key === name) {
      return value;
    }
  }

  return undefined;
}

export function getRequiredEnv(name: string) {
  const value = process.env[name]?.trim() || getEnvFromFile(name)?.trim();

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export function getSupabaseEnv() {
  return {
    anonKey: getRequiredEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY"),
    serviceRoleKey: getRequiredEnv("SUPABASE_SERVICE_ROLE_KEY"),
    url: getRequiredEnv("NEXT_PUBLIC_SUPABASE_URL"),
  } as const;
}
