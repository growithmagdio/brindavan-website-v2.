"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { Alert, buttonSizes, buttonStyles, fieldLabelStyles, inputStyles } from "@/components/dashboard/ui";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

export function PortalLoginForm() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/portal";
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [supabase] = useState(() => createSupabaseBrowserClient());

  function buildRedirectTo() {
    if (typeof window === "undefined") {
      return "";
    }

    const callbackUrl = new URL("/auth/callback", window.location.origin);
    callbackUrl.searchParams.set("next", next);
    return callbackUrl.toString();
  }

  function sendMagicLink(event?: FormEvent) {
    event?.preventDefault();
    startTransition(async () => {
      setError(null);
      setNotice(null);

      const trimmedEmail = email.trim();
      if (!trimmedEmail) {
        setError("Enter the email address linked to your portal access.");
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithOtp({
        email: trimmedEmail,
        options: {
          emailRedirectTo: buildRedirectTo(),
        },
      });

      if (signInError) {
        setError(signInError.message);
        return;
      }

      setNotice("Check your email — we’ve sent you a secure sign-in link.");
    });
  }

  function continueWithGoogle() {
    startTransition(async () => {
      setError(null);

      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: buildRedirectTo(),
        },
      });

      if (oauthError) {
        setError(oauthError.message);
      }
    });
  }

  return (
    <div className="enter">
      <h1 className="font-sans text-2xl font-bold tracking-[-0.02em] text-fg">Sign in to your portal</h1>
      <p className="mt-2 font-sans text-sm leading-6 text-fg-muted">We&apos;ll email you a secure one-time link. No password to remember.</p>

      <form className="mt-8 space-y-4" onSubmit={sendMagicLink} noValidate>
        <label className="block">
          <span className={fieldLabelStyles}>Email</span>
          <input
            type="email"
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={`${inputStyles} h-11`}
            placeholder="name@company.com"
          />
        </label>

        {notice ? <Alert tone="success">{notice}</Alert> : null}
        {error ? <Alert tone="danger">{error}</Alert> : null}

        <button type="submit" disabled={isPending} className={`${buttonStyles.primary} ${buttonSizes.lg} w-full`}>
          {isPending ? (
            <>
              <span aria-hidden className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Sending...
            </>
          ) : (
            "Send Magic Link"
          )}
        </button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-line" />
        <span className="font-sans text-2xs font-semibold uppercase tracking-[0.16em] text-fg-subtle">or</span>
        <div className="h-px flex-1 bg-line" />
      </div>

      <button type="button" onClick={continueWithGoogle} disabled={isPending} className={`${buttonStyles.secondary} ${buttonSizes.lg} w-full`}>
        <svg aria-hidden width="18" height="18" viewBox="0 0 48 48">
          <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
          <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
          <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
          <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
        </svg>
        Continue with Google
      </button>

      <p className="mt-8 font-sans text-xs leading-5 text-fg-subtle">
        Don&apos;t have access yet? Your Brindavan accountant can invite you. Write to{" "}
        <a href="mailto:info@brindavanaccounts.com" className="font-medium text-primary underline-offset-2 hover:underline">
          info@brindavanaccounts.com
        </a>
        .
      </p>
    </div>
  );
}
