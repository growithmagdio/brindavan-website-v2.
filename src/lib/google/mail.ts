import "server-only";
import { PORTAL_CONFIG as C } from "./config";
import { googleFetch, GoogleApiError } from "./token";

/*
 * Sends mail through Gmail as the company mailbox (contact@), so it leaves Google Workspace's own servers
 * with the domain's normal SPF/DKIM and lands in the inbox. Uses domain-wide delegation limited to
 * the gmail.send scope; the JWT is signed by Google (signJwt), so there is still no key file.
 */
let mailToken: { token: string; exp: number } | null = null;

async function gmailToken(): Promise<string> {
  if (mailToken && Date.now() < mailToken.exp - 60_000) return mailToken.token;
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: C.serviceAccount,
    sub: C.mailFrom,
    scope: "https://www.googleapis.com/auth/gmail.send",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  };
  const signed = await googleFetch(`https://iamcredentials.googleapis.com/v1/projects/-/serviceAccounts/${C.serviceAccount}:signJwt`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ payload: JSON.stringify(claims) }),
  });
  const { signedJwt } = (await signed.json()) as { signedJwt: string };
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: signedJwt }),
  });
  if (!res.ok) throw new GoogleApiError(res.status, `Gmail access refused: ${(await res.text()).slice(0, 300)}`);
  const json = (await res.json()) as { access_token: string; expires_in: number };
  mailToken = { token: json.access_token, exp: Date.now() + json.expires_in * 1000 };
  return json.access_token;
}

const b64 = (text: string) => Buffer.from(text, "utf8").toString("base64");
const encodeHeader = (text: string) => (/^[\x20-\x7e]*$/.test(text) ? text : `=?UTF-8?B?${b64(text)}?=`);

export async function sendMail(opts: { to: string; subject: string; text: string; html: string }) {
  const boundary = `b_${crypto.randomUUID()}`;
  const mime = [
    `From: ${encodeHeader(C.mailFromName)} <${C.mailFrom}>`,
    `To: ${opts.to}`,
    `Reply-To: ${C.mailFrom}`,
    `Subject: ${encodeHeader(opts.subject)}`,
    "MIME-Version: 1.0",
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
    "",
    `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    b64(opts.text),
    `--${boundary}`,
    'Content-Type: text/html; charset="UTF-8"',
    "Content-Transfer-Encoding: base64",
    "",
    b64(opts.html),
    `--${boundary}--`,
    "",
  ].join("\r\n");
  const res = await fetch("https://gmail.googleapis.com/gmail/v1/users/me/messages/send", {
    method: "POST",
    headers: { Authorization: `Bearer ${await gmailToken()}`, "Content-Type": "application/json" },
    body: JSON.stringify({ raw: Buffer.from(mime, "utf8").toString("base64url") }),
  });
  if (!res.ok) throw new GoogleApiError(res.status, `Email not sent: ${(await res.text()).slice(0, 300)}`);
}
