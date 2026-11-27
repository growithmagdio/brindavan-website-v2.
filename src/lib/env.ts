function requiredValue(name: string, value: string | undefined): string {
  const trimmed = value?.trim();
  if (!trimmed) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return trimmed;
}

export function getPublicSiteUrl(): string {
  return requiredValue("NEXT_PUBLIC_SITE_URL", process.env.NEXT_PUBLIC_SITE_URL).replace(/\/+$/, "");
}

export function getSupabasePublicEnv() {
  return {
    url: requiredValue("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
    anonKey: requiredValue("NEXT_PUBLIC_SUPABASE_ANON_KEY", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
  } as const;
}

export function getSupabaseServiceEnv() {
  return {
    serviceRoleKey: requiredValue("SUPABASE_SERVICE_ROLE_KEY", process.env.SUPABASE_SERVICE_ROLE_KEY),
  } as const;
}

export function getGoogleDriveEnv() {
  return {
    serviceAccountEmail: requiredValue("GOOGLE_SERVICE_ACCOUNT_EMAIL", process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL),
    privateKey: requiredValue("GOOGLE_PRIVATE_KEY", process.env.GOOGLE_PRIVATE_KEY).replace(/\\n/g, "\n"),
    sharedDriveId: requiredValue("GOOGLE_SHARED_DRIVE_ID", process.env.GOOGLE_SHARED_DRIVE_ID),
    rootFolderId: requiredValue("GOOGLE_DRIVE_FOLDER_ID", process.env.GOOGLE_DRIVE_FOLDER_ID),
  } as const;
}

export function getResendEnv() {
  return {
    apiKey: requiredValue("RESEND_API_KEY", process.env.RESEND_API_KEY),
    to: requiredValue("CONTACT_EMAIL_TO", process.env.CONTACT_EMAIL_TO),
    from: requiredValue("CONTACT_EMAIL_FROM", process.env.CONTACT_EMAIL_FROM),
  } as const;
}
