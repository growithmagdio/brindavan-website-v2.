import "server-only";
import { ExternalAccountClient, type BaseExternalAccountClient } from "google-auth-library";
import { getVercelOidcToken } from "@vercel/oidc";
import { PORTAL_CONFIG as C } from "./config";

/*
 * Keyless access to Google: Vercel proves which project is calling (OIDC), Google swaps that for a
 * short-lived token of the portal-drive service account. No key file or password is stored anywhere.
 */
let client: BaseExternalAccountClient | null = null;

function getClient() {
  if (!client) {
    client = ExternalAccountClient.fromJSON({
      type: "external_account",
      audience: `//iam.googleapis.com/projects/${C.gcpProjectNumber}/locations/global/workloadIdentityPools/${C.wifPool}/providers/${C.wifProvider}`,
      subject_token_type: "urn:ietf:params:oauth:token-type:jwt",
      token_url: "https://sts.googleapis.com/v1/token",
      service_account_impersonation_url: `https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${C.serviceAccount}:generateAccessToken`,
      subject_token_supplier: { getSubjectToken: () => getVercelOidcToken() },
      scopes: [
        "https://www.googleapis.com/auth/drive",
        "https://www.googleapis.com/auth/spreadsheets",
        "https://www.googleapis.com/auth/cloud-platform",
      ],
    });
    if (!client) throw new Error("Google credentials could not be created");
  }
  return client;
}

export async function googleAccessToken(): Promise<string> {
  const { token } = await getClient().getAccessToken();
  if (!token) throw new Error("No Google access token");
  return token;
}

export class GoogleApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function googleFetch(url: string, init: RequestInit = {}): Promise<Response> {
  for (let attempt = 0; attempt < 5; attempt++) {
    const headers = new Headers(init.headers);
    headers.set("Authorization", `Bearer ${await googleAccessToken()}`);
    const response = await fetch(url, { ...init, headers, cache: "no-store" });
    const retryable = response.status === 429 || response.status >= 500 || (response.status === 403 && (await peekRateLimit(response)));
    if (!retryable || attempt === 4) {
      if (!response.ok) throw new GoogleApiError(response.status, (await response.text()).slice(0, 400));
      return response;
    }
    await new Promise((resolve) => setTimeout(resolve, 400 * 2 ** attempt));
  }
  throw new GoogleApiError(503, "Google not responding");
}

async function peekRateLimit(response: Response) {
  try {
    return /rateLimit/i.test(await response.clone().text());
  } catch {
    return false;
  }
}
