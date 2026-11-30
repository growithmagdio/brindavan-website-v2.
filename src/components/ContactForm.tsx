"use client";

import { useState, useTransition } from "react";
import {
  CONTACT_SUBJECT_OPTIONS,
  ContactFormErrors,
  ContactFormValues,
  getEmptyContactFormValues,
  validateContactPayload,
} from "@/lib/contact";

export function ContactForm() {
  const [values, setValues] = useState<ContactFormValues>(getEmptyContactFormValues);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [submitted, setSubmitted] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function updateValue<K extends keyof ContactFormValues>(key: K, value: ContactFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    const result = validateContactPayload(values);
    if (!result.data) {
      setErrors(result.errors);
      return;
    }

    setErrors({});

    startTransition(async () => {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(result.data),
      });

      const body = (await response.json().catch(() => null)) as
        | { success?: boolean; error?: string }
        | null;

      if (!response.ok || !body?.success) {
        setServerError("Something went wrong. Please try calling us at +65-81398215.");
        return;
      }

      setSubmitted(true);
    });
  }

  if (submitted) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50 p-8 text-left">
        <h2 className="font-sans text-2xl font-semibold text-emerald-900">Thank you!</h2>
        <p className="mt-3 font-sans text-base leading-7 text-emerald-800">
          We&apos;ll be in touch within 1 business day.
        </p>
      </div>
    );
  }

  return (
    <form className="space-y-5 rounded-card bg-white p-8 shadow-lift md:p-10" onSubmit={handleSubmit} noValidate>
      {serverError ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 font-sans text-sm text-red-700">{serverError}</div>
      ) : null}

      <div className="grid gap-5 md:grid-cols-2">
        <Field
          label="Full Name"
          error={errors.name}
          input={
            <input
              type="text"
              value={values.name}
              onChange={(event) => updateValue("name", event.target.value)}
              className="w-full rounded-card border border-transparent bg-[rgba(120, 88, 192,0.05)] px-4 py-3.5 font-sans text-[16px] text-ink outline-none transition focus:border-signal focus:bg-white"
              placeholder="Your name"
            />
          }
        />

        <Field
          label="Email"
          error={errors.email}
          input={
            <input
              type="email"
              value={values.email}
              onChange={(event) => updateValue("email", event.target.value)}
              className="w-full rounded-card border border-transparent bg-[rgba(120, 88, 192,0.05)] px-4 py-3.5 font-sans text-[16px] text-ink outline-none transition focus:border-signal focus:bg-white"
              placeholder="name@example.com"
            />
          }
        />
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <Field
          label="Phone"
          error={errors.phone}
          input={
            <input
              type="tel"
              value={values.phone}
              onChange={(event) => updateValue("phone", event.target.value)}
              className="w-full rounded-card border border-transparent bg-[rgba(120, 88, 192,0.05)] px-4 py-3.5 font-sans text-[16px] text-ink outline-none transition focus:border-signal focus:bg-white"
              placeholder="+65 8123 4567"
            />
          }
        />

        <Field
          label="Subject"
          error={errors.subject}
          input={
            <select
              value={values.subject}
              onChange={(event) => updateValue("subject", event.target.value)}
              className="w-full rounded-card border border-transparent bg-[rgba(120, 88, 192,0.05)] px-4 py-3.5 font-sans text-[16px] text-ink outline-none transition focus:border-signal focus:bg-white"
            >
              <option value="">Select a subject</option>
              {CONTACT_SUBJECT_OPTIONS.map((subject) => (
                <option key={subject} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
          }
        />
      </div>

      <Field
        label="Message"
        error={errors.message}
        input={
          <textarea
            rows={6}
            value={values.message}
            onChange={(event) => updateValue("message", event.target.value)}
            className="w-full rounded-card border border-transparent bg-[rgba(120, 88, 192,0.05)] px-4 py-3.5 font-sans text-[16px] text-ink outline-none transition focus:border-signal focus:bg-white"
            placeholder="Tell us a bit about what you need help with."
          />
        }
      />

      <button
        type="submit"
        disabled={isPending}
        className="inline-flex items-center justify-center rounded-button bg-brand-accent px-6 py-3.5 font-sans text-[15px] font-medium tracking-[0.03em] text-white transition hover:bg-brand-accent-light hover:shadow-warm disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isPending ? "Sending..." : "Send Enquiry"}
      </button>
    </form>
  );
}

function Field({
  label,
  error,
  input,
}: {
  label: string;
  error?: string;
  input: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block font-sans text-sm font-medium text-brand-dark">{label}</span>
      {input}
      {error ? <span className="mt-2 block font-sans text-sm text-red-600">{error}</span> : null}
    </label>
  );
}
