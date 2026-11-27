import fs from "node:fs";
import { expect, type Page } from "@playwright/test";
import { TEST_ACCOUNTS, TEST_PASSWORD } from "../../../scripts/portal-test-fixtures.mjs";
import { AUTH_DIR, AUTH_STATE_PATHS, TEST_BASE_URL, getSupabaseEnv } from "./env";

type SessionResponse = {
  access_token: string;
  refresh_token: string;
};

type RoleName = keyof typeof AUTH_STATE_PATHS;

const ACCOUNTS_BY_ROLE: Record<RoleName, (typeof TEST_ACCOUNTS)[number]> = {
  admin: TEST_ACCOUNTS.find((account) => account.role === "admin")!,
  staff: TEST_ACCOUNTS.find((account) => account.role === "staff")!,
  client1: TEST_ACCOUNTS.find((account) => account.email === "amelia@lioncity.test")!,
  client2: TEST_ACCOUNTS.find((account) => account.email === "finance@marinaretail.test")!,
};

export function getAccount(role: RoleName) {
  return ACCOUNTS_BY_ROLE[role];
}

export async function fetchPasswordSession(email: string): Promise<SessionResponse> {
  const { anonKey, url } = getSupabaseEnv();
  const response = await fetch(`${url}/auth/v1/token?grant_type=password`, {
    method: "POST",
    headers: {
      apikey: anonKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      password: TEST_PASSWORD,
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to create password session for ${email}: ${response.status} ${await response.text()}`);
  }

  const body = (await response.json()) as SessionResponse;

  if (!body.access_token || !body.refresh_token) {
    throw new Error(`Supabase did not return a complete session for ${email}.`);
  }

  return body;
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function seedStorageState(page: Page, role: RoleName, expectedPath: string) {
  fs.mkdirSync(AUTH_DIR, { recursive: true });

  const account = getAccount(role);
  const session = await fetchPasswordSession(account.email);
  const callbackUrl = `${TEST_BASE_URL}/auth/callback?next=${encodeURIComponent(expectedPath)}#access_token=${encodeURIComponent(session.access_token)}&refresh_token=${encodeURIComponent(session.refresh_token)}`;

  await page.goto(callbackUrl, { waitUntil: "networkidle" });
  await expect(page).toHaveURL(new RegExp(`${escapeRegex(expectedPath)}$`));
  await page.context().storageState({ path: AUTH_STATE_PATHS[role] });
}
