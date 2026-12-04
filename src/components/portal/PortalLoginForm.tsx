"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Alert, buttonSizes, buttonStyles, fieldLabelStyles, inputStyles } from "@/components/dashboard/ui";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { DEMO_LOGIN } from "@/lib/portal-demo";


function safeNext(candidate: string | null) {
  return candidate && candidate.startsWith("/portal") && !candidate.startsWith("//") ? candidate : "/portal";
}

export function PortalLoginForm({ demoEnabled = false }: { demoEnabled?: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get("next"));
  const [mode, setMode] = useState<"signin" | "forgot">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [supabase] = useState(() => createSupabaseBrowserClient());

  function signIn(event: FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      setError(null);
      setNotice(null);
      const trimmed = email.trim().toLowerCase();
      if (!trimmed || !password) {
        setError("Enter the email and password given to you by Brindavan.");
        return;
      }

      if (demoEnabled && trimmed === DEMO_LOGIN.email && password === DEMO_LOGIN.password) {
        router.push("/portal/demo");
        return;
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({ email: trimmed, password });
      if (signInError) {
        // One message for every failure, so the form never reveals which emails have accounts.
        setError("That email and password don't match an active portal account. Check them and try again, or reset your password.");
        return;
      }
      router.replace(next);
      router.refresh();
    });
  }

  function sendReset(event: FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      setError(null);
      setNotice(null);
      const trimmed = email.trim().toLowerCase();
      if (!trimmed) {
        setError("Enter the email address linked to your portal account.");
        return;
      }
      const callback = new URL("/auth/callback", window.location.origin);
      callback.searchParams.set("next", "/portal/reset-password");
      await supabase.auth.resetPasswordForEmail(trimmed, { redirectTo: callback.toString() });
      // Same answer whether or not the account exists.
      setNotice("If that email has a portal account, we've sent instructions to set a new password. The link works once and expires in an hour.");
    });
  }

  return (
    <div className="enter">
      <h1 className="font-sans text-2xl font-bold tracking-[-0.02em] text-fg">{mode === "signin" ? "Sign in to your portal" : "Reset your password"}</h1>
      <p className="mt-2 font-sans text-sm leading-6 text-fg-muted">
        {mode === "signin"
          ? "Use the email and password your Brindavan accountant set up for you."
          : "Enter your portal email and we'll send you instructions to choose a new password."}
      </p>

      <form className="mt-8 space-y-4" onSubmit={mode === "signin" ? signIn : sendReset} noValidate>
        <label className="block">
          <span className={fieldLabelStyles}>Email</span>
          <input
            type="email"
            autoComplete="username"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={`${inputStyles} h-11`}
            placeholder="name@company.com"
            required
          />
        </label>

        {mode === "signin" && (
          <div>
            <div className="flex items-center justify-between">
              <label htmlFor="portal-password" className={fieldLabelStyles}>
                Password
              </label>
              <button
                type="button"
                onClick={() => {
                  setMode("forgot");
                  setError(null);
                  setNotice(null);
                }}
                className="mb-1.5 font-sans text-xs font-semibold text-primary underline-offset-2 hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <input
                id="portal-password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className={`${inputStyles} h-11 pr-16`}
                placeholder="Your password"
                required
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 font-sans text-xs font-semibold text-fg-muted hover:text-fg"
                aria-label={show ? "Hide password" : "Show password"}
              >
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
          ) : mode === "signin" ? (
            "Sign in"
          ) : (
            "Send reset instructions"
          )}
        </button>

        {mode === "forgot" && (
          <button
            type="button"
            onClick={() => {
              setMode("signin");
              setError(null);
              setNotice(null);
            }}
            className="w-full font-sans text-sm font-semibold text-primary underline-offset-2 hover:underline"
          >
            Back to sign in
          </button>
        )}
      </form>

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
