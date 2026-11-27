"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LOGO_SRC } from "@/lib/constants";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

function sanitizeNextPath(candidate: string | null) {
  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//")) {
    return "/portal";
  }

  try {
    const url = new URL(candidate, "http://localhost");
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/portal";
  }
}

function isMissingPkceVerifierError(error: unknown) {
  return error instanceof Error && error.message.includes("PKCE code verifier not found in storage");
}

async function waitForSession(
  supabase: ReturnType<typeof createSupabaseBrowserClient>,
  attempts = 8,
  delayMs = 200,
) {
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session) {
      return session;
    }

    await new Promise((resolve) => {
      window.setTimeout(resolve, delayMs);
    });
  }

  return null;
}

export default function AuthCallbackPage() {
  const [error, setError] = useState<string | null>(null);
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);

  useEffect(() => {
    let cancelled = false;

    async function finishSignIn() {
      const url = new URL(window.location.href);
      const nextPath = sanitizeNextPath(url.searchParams.get("next"));

      try {
        const code = url.searchParams.get("code");
        const existingSession = await waitForSession(supabase, 1, 0);

        if (existingSession) {
          window.location.replace(nextPath);
          return;
        }

        if (code) {
          const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

          if (exchangeError && !isMissingPkceVerifierError(exchangeError)) {
            throw exchangeError;
          }
        } else {
          const hash = window.location.hash.startsWith("#") ? window.location.hash.slice(1) : window.location.hash;
          const hashParams = new URLSearchParams(hash);
          const accessToken = hashParams.get("access_token");
          const refreshToken = hashParams.get("refresh_token");

          if (!accessToken || !refreshToken) {
            throw new Error("The sign-in link is missing a session token. Request a new magic link and try again.");
          }

          const { error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken,
          });

          if (sessionError) {
            throw sessionError;
          }
        }

        const session = await waitForSession(supabase);

        if (!session) {
          throw new Error("Your session could not be established. Request a new magic link and try again.");
        }

        if (!cancelled) {
          window.location.replace(nextPath);
        }
      } catch (callbackError) {
        if (isMissingPkceVerifierError(callbackError)) {
          const session = await waitForSession(supabase, 6, 250);

          if (session && !cancelled) {
            window.location.replace(nextPath);
            return;
          }
        }

        if (!cancelled) {
          setError(callbackError instanceof Error ? callbackError.message : "We could not complete sign-in.");
        }
      }
    }

    void finishSignIn();

    return () => {
      cancelled = true;
    };
  }, [supabase]);

  return (
    <main className="grid min-h-dvh place-items-center bg-canvas px-6 py-16 font-sans">
      <div className="enter w-full max-w-md rounded-2xl border border-line bg-surface p-8 text-center shadow-elev-2">
        <Image src={LOGO_SRC} alt="Brindavan Accounts" width={150} height={40} priority className="mx-auto h-10 w-auto" style={{ width: "auto" }} />
        {error ? (
          <>
            <h1 className="mt-8 text-xl font-semibold tracking-[-0.01em] text-fg">We couldn&apos;t finish signing you in</h1>
            <p role="alert" className="mt-3 rounded-xl border border-danger/25 bg-danger-soft px-4 py-3 text-sm text-danger">
              {error}
            </p>
            <Link href="/portal/login" className="focus-ring mt-6 inline-flex h-10 items-center justify-center rounded-xl bg-primary-solid px-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover">
              Request a new sign-in link
            </Link>
          </>
        ) : (
          <>
            <span aria-hidden className="mx-auto mt-8 block h-10 w-10 animate-spin rounded-full border-[3px] border-primary-soft border-t-primary" />
            <h1 className="mt-6 text-xl font-semibold tracking-[-0.01em] text-fg">Completing your sign-in</h1>
            <p role="status" className="mt-2 text-sm leading-6 text-fg-muted">
              Securely confirming your session and taking you to your portal.
            </p>
          </>
        )}
      </div>
    </main>
  );
}
