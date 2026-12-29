"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { staffMember } from "@/lib/portal-staff";
import { GoogleAuthProvider, signInWithEmailAndPassword, signInWithPopup, signOut, type User } from "firebase/auth";
import { Alert, buttonSizes, buttonStyles, fieldLabelStyles, inputStyles } from "@/components/dashboard/ui";
import { authErrorCode, portalAuth } from "@/lib/firebase-client";
import { DEMO_LOGIN } from "@/lib/portal-demo";

async function startSession(user: User) {
  const res = await fetch("/api/portal/session", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken: await user.getIdToken(true) }),
  });
  const body = (await res.json().catch(() => ({}))) as { next?: string; error?: string };
  await signOut(await portalAuth()); // the httpOnly server session is all we keep
  if (!res.ok) throw new Error(body.error || "Sign-in failed");
  return body.next || "/portal";
}

export function PortalLoginForm({ demoEnabled = false }: { demoEnabled?: boolean }) {
  const router = useRouter();
  const [mode, setMode] = useState<"signin" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function reset() {
    setError(null);
    setNotice(null);
  }

  function signIn(event: FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      reset();
      const trimmed = email.trim().toLowerCase();
      if (!trimmed || !password) {
        setError("Enter the email and password for your portal account.");
        return;
      }
      if (demoEnabled && trimmed === DEMO_LOGIN.email && password === DEMO_LOGIN.password) {
        router.push("/portal/demo");
        return;
      }
      try {
        const { user } = await signInWithEmailAndPassword(await portalAuth(), trimmed, password);
        router.replace(await startSession(user));
        router.refresh();
      } catch (err) {
        const message = authErrorCode(err) ? null : err instanceof Error ? err.message : null;
        // One message for wrong passwords and unknown emails, so the form never reveals who has an account.
        setError(message || "That email and password don't match an active portal account. Check them and try again, or reset your password.");
      }
    });
  }

  function staffSignIn() {
    startTransition(async () => {
      reset();
      try {
        const provider = new GoogleAuthProvider();
        provider.setCustomParameters({ hd: "brindavanaccounts.com", prompt: "select_account" });
        const auth = await portalAuth();
        const { user } = await signInWithPopup(auth, provider);
        if (!staffMember(user.email)) {
          await signOut(auth);
          setError("This Google account can't open the staff portal. Only Brindavan staff (ceo@, contact@ and it@brindavanaccounts.com) can sign in here.");
          return;
        }
        router.replace(await startSession(user));
        router.refresh();
      } catch (err) {
        const code = authErrorCode(err);
        if (!code) {
          setError(err instanceof Error ? err.message : "Sign-in failed");
        } else if (code === "popup-blocked" || code === "popup-closed-by-user" || code === "cancelled-popup-request") {
          setError("The Google sign-in window was blocked or closed. Allow pop-ups for this site (icon at the right of the address bar) and try again.");
        } else {
          setError(`Google sign-in failed (${code}). Please send this message to your IT contact.`);
        }
      }
    });
  }

  function sendReset(event: FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      reset();
      const trimmed = email.trim().toLowerCase();
      if (!trimmed) {
        setError("Enter the email address linked to your portal account.");
        return;
      }
      await fetch("/api/portal/password-reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      }).catch(() => null); // same answer either way
      setNotice("If that email has a portal account, we've sent a link from contact@brindavanaccounts.com to set a new password.");
    });
  }

  return (
    <div className="enter">
      <h1 className="font-sans text-2xl font-bold tracking-[-0.02em] text-fg">{mode === "signin" ? "Sign in to your portal" : "Reset your password"}</h1>
      <p className="mt-2 font-sans text-sm leading-6 text-fg-muted">
        {mode === "signin"
          ? "Use the email Brindavan registered for you and the password you chose."
          : "Enter your portal email and we'll send you a link to choose a new password."}
      </p>

      <form className="mt-8 space-y-4" onSubmit={mode === "signin" ? signIn : sendReset} noValidate>
        <label className="block">
          <span className={fieldLabelStyles}>Email</span>
          <input type="email" autoComplete="username" inputMode="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${inputStyles} h-11`} placeholder="name@company.com" required />
        </label>

        {mode === "signin" && (
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="portal-password" className={fieldLabelStyles}>
                Password
              </label>
              <button type="button" onClick={() => { setMode("forgot"); reset(); }} className="mb-1.5 font-sans text-xs font-semibold text-primary underline-offset-2 hover:underline">
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input id="portal-password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputStyles} h-11 pr-16`} placeholder="Your password" required />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 font-sans text-xs font-semibold text-fg-muted hover:text-fg" aria-label={show ? "Hide password" : "Show password"}>
                {show ? "Hide" : "Show"}
              </button>
            </div>
          </div>
        )}

        {notice ? <Alert tone="success">{notice}</Alert> : null}
        {error ? <Alert tone="danger">{error}</Alert> : null}

        <button type="submit" disabled={isPending} className={`${buttonStyles.primary} ${buttonSizes.lg} w-full`}>
          {isPending ? (
            <>
              <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              {mode === "signin" ? "Signing in..." : "Sending..."}
            </>
          ) : mode === "signin" ? "Sign in" : "Send reset link"}
        </button>

        {mode === "forgot" && (
          <button type="button" onClick={() => { setMode("signin"); reset(); }} className="w-full font-sans text-sm font-semibold text-primary underline-offset-2 hover:underline">
            Back to sign in
          </button>
        )}
      </form>

      {mode === "signin" && (
        <div className="mt-6 border-t border-line pt-5">
          <button type="button" onClick={staffSignIn} disabled={isPending} className={`${buttonStyles.secondary} ${buttonSizes.md} w-full`}>
            <svg aria-hidden width="16" height="16" viewBox="0 0 48 48"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.3l7.8 6C12.3 13.5 17.6 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4 7.1-10 7.1-17.5z"/><path fill="#FBBC05" d="M10.4 28.7c-.5-1.4-.8-3-.8-4.7s.3-3.3.8-4.7l-7.8-6C.9 16.6 0 20.2 0 24s.9 7.4 2.6 10.7l7.8-6z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.4 0-11.7-4-13.6-9.8l-7.8 6C6.6 42.6 14.6 48 24 48z"/></svg>
            Brindavan staff: sign in with Google
          </button>
        </div>
      )}

      <p className="mt-8 font-sans text-xs leading-5 text-fg-subtle">
        Portal accounts are created by Brindavan for existing clients only. Need access? Write to{" "}
        <a href="mailto:info@brindavanaccounts.com" className="font-medium text-primary underline-offset-2 hover:underline">
          info@brindavanaccounts.com
        </a>
        .
      </p>
    </div>
  );
}
