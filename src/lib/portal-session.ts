import "server-only";
import { cookies, headers } from "next/headers";
import { importX509, jwtVerify, decodeProtectedHeader, type JWTPayload } from "jose";
import { staffMember } from "@/lib/portal-staff";
import { PORTAL_CONFIG as C } from "@/lib/google/config";
import { googleFetch } from "@/lib/google/token";
import { clientAccess, type ClientAccess } from "@/lib/portal-access";
import { sendMail } from "@/lib/google/mail";
import { passwordEmail } from "@/lib/portal-email";

const IDT = "https://identitytoolkit.googleapis.com/v1";

type FirebaseClaims = JWTPayload & { email?: string; email_verified?: boolean; firebase?: { sign_in_provider?: string } };

export type PortalUser =
  | { kind: "staff"; uid: string; email: string }
  | { kind: "client"; uid: string; email: string; access: ClientAccess };

/* ---------- verify Google-signed session cookies (no secret of our own needed) ---------- */
let certs: { at: number; keys: Record<string, string> } | null = null;
async function sessionCerts() {
  if (certs && Date.now() - certs.at < 3600_000) return certs.keys;
  const res = await fetch("https://www.googleapis.com/identitytoolkit/v3/relyingparty/publicKeys", { cache: "no-store" });
  certs = { at: Date.now(), keys: (await res.json()) as Record<string, string> };
  return certs.keys;
}

export async function verifySessionCookie(cookie: string): Promise<FirebaseClaims | null> {
  try {
    const { kid } = decodeProtectedHeader(cookie);
    const pem = kid ? (await sessionCerts())[kid] : undefined;
    if (!pem) return null;
    const { payload } = await jwtVerify(cookie, await importX509(pem, "RS256"), {
      issuer: `https://session.firebase.google.com/${C.firebaseProjectId}`,
      audience: C.firebaseProjectId,
    });
    return payload as FirebaseClaims;
  } catch {
    return null;
  }
}

/** Decides what a signed-in Firebase identity may do. Staff must use their Google Workspace account. */
export async function authorise(claims: FirebaseClaims): Promise<PortalUser | null> {
  const email = (claims.email || "").toLowerCase();
  const uid = claims.sub || "";
  if (!email || !uid) return null;
  const provider = claims.firebase?.sign_in_provider;
  if (provider === "google.com") {
    // Staff only: one of the 3 fixed Brindavan Google accounts, verified by Google.
    return claims.email_verified && staffMember(email) && C.staffEmails.includes(email) ? { kind: "staff", uid, email } : null;
  }
  if (provider === "password") {
    // Only logins Brindavan created are marked verified, so a self-made account with a client's email gets nothing.
    if (!claims.email_verified) return null;
    const access = await clientAccess(email);
    return access ? { kind: "client", uid, email, access } : null;
  }
  return null;
}

export async function currentUser(): Promise<PortalUser | null> {
  const cookie = (await cookies()).get(C.sessionCookie)?.value;
  if (!cookie) return null;
  const claims = await verifySessionCookie(cookie);
  return claims ? authorise(claims) : null;
}

export async function requestIp() {
  const h = await headers();
  return (h.get("x-forwarded-for") || "").split(",")[0].trim();
}

/* ---------- Identity Toolkit admin calls, made as the portal service account ---------- */
const project = () => `${IDT}/projects/${C.firebaseProjectId}`;

async function idt<T>(path: string, body: unknown): Promise<T> {
  const res = await googleFetch(`${project()}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return (await res.json()) as T;
}

export async function createSessionCookie(idToken: string): Promise<string> {
  const { sessionCookie } = await idt<{ sessionCookie: string }>(":createSessionCookie", { idToken, validDuration: String(C.sessionHours * 3600) });
  return sessionCookie;
}

export async function findLogin(email: string): Promise<{ localId: string; disabled?: boolean } | null> {
  const { users } = await idt<{ users?: { localId: string; disabled?: boolean }[] }>("/accounts:lookup", { email: [email] });
  return users?.[0] ?? null;
}

export async function createLogin(email: string): Promise<string> {
  // A random password nobody knows; the client chooses their own from the invite email.
  const password = Buffer.from(crypto.getRandomValues(new Uint8Array(24))).toString("base64url");
  const existing = await findLogin(email);
  if (existing) {
    // Reset anything someone else may have set on this email before Brindavan invited its owner.
    await idt("/accounts:update", { localId: existing.localId, disableUser: false, emailVerified: true, password });
    return existing.localId;
  }
  const { localId } = await idt<{ localId: string }>("/accounts", { email, password, emailVerified: true });
  return localId;
}

export async function setLoginDisabled(email: string, disabled: boolean) {
  const existing = await findLogin(email);
  if (existing) await idt("/accounts:update", { localId: existing.localId, disableUser: disabled });
}

/** Creates a one-time "set password" link (Firebase does not send anything) and emails it from the company mailbox. */
export async function sendPasswordEmail(email: string, continueUrl: string, opts: { company?: string; firstInvite?: boolean } = {}) {
  const { oobLink } = await idt<{ oobLink: string }>("/accounts:sendOobCode", { requestType: "PASSWORD_RESET", email, returnOobLink: true, continueUrl });
  const message = passwordEmail({ email, link: oobLink, company: opts.company, firstInvite: opts.firstInvite ?? true });
  await sendMail({ to: email, ...message });
}
