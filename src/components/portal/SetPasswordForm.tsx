"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Alert, buttonSizes, buttonStyles, fieldLabelStyles, inputStyles } from "@/components/dashboard/ui";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

const RULES = [
  { test: (p: string) => p.length >= 12, label: "At least 12 characters" },
  { test: (p: string) => /[A-Z]/.test(p) && /[a-z]/.test(p), label: "Upper and lower case letters" },
  { test: (p: string) => /\d/.test(p), label: "At least one number" },
];

export function SetPasswordForm() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [supabase] = useState(() => createSupabaseBrowserClient());

  function submit(event: FormEvent) {
    event.preventDefault();
    startTransition(async () => {
      setError(null);
      if (!RULES.every((r) => r.test(password))) {
        setError("Choose a password that meets all three rules.");
        return;
      }
      if (password !== confirm) {
        setError("The two passwords don't match.");
        return;
      }
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) {
        setError("We couldn't save that password. Your reset link may have expired; request a new one from the sign-in page.");
        return;
      }
      router.replace("/portal");
      router.refresh();
    });
  }

  return (
    <div className="enter">
      <h1 className="text-2xl font-bold tracking-[-0.02em] text-fg">Set a new password</h1>
      <p className="mt-2 text-sm leading-6 text-fg-muted">You&apos;ll use this with your email to sign in to the Brindavan portal.</p>
      <form className="mt-8 space-y-4" onSubmit={submit} noValidate>
        <label className="block">
          <span className={fieldLabelStyles}>New password</span>
          <input type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className={`${inputStyles} h-11`} />
        </label>
        <ul className="space-y-1 text-xs">
          {RULES.map((r) => (
            <li key={r.label} className={r.test(password) ? "text-emerald-600" : "text-fg-subtle"}>
              {r.test(password) ? "✓" : "•"} {r.label}
            </li>
          ))}
        </ul>
        <label className="block">
          <span className={fieldLabelStyles}>Confirm password</span>
          <input type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} className={`${inputStyles} h-11`} />
        </label>
        {error ? <Alert tone="danger">{error}</Alert> : null}
        <button type="submit" disabled={isPending} className={`${buttonStyles.primary} ${buttonSizes.lg} w-full`}>
          {isPending ? "Saving..." : "Save password and continue"}
        </button>
      </form>
    </div>
  );
}
