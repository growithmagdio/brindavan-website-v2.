import "server-only";

/** Settings for the Google Drive client portal. None of these are secrets. */
export const PORTAL_CONFIG = {
  firebaseProjectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "brindavan-portal-login",
  firebaseApiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyCKLRG2tKcc9USIbvlHG4-xApXLOvE75MY",
  gcpProjectNumber: process.env.GCP_PROJECT_NUMBER || "105209889525",
  wifPool: process.env.GCP_WIF_POOL || "vercel",
  wifProvider: process.env.GCP_WIF_PROVIDER || "vercel-portal",
  serviceAccount: process.env.GCP_SERVICE_ACCOUNT || "portal-drive@brindavan-portal-login.iam.gserviceaccount.com",
  sharedDriveName: process.env.PORTAL_SHARED_DRIVE_NAME || "Brindavan Client Portal",
  activeFolder: "Clients",
  formerFolder: "Former",
  uploadsFolder: "Client Uploads",
  accessSheetName: "_Portal access",
  activitySheetName: "_Portal activity log",
  staffEmails: (process.env.PORTAL_STAFF_EMAILS || "ceo@brindavanaccounts.com,contact@brindavanaccounts.com,it@brindavanaccounts.com")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean),
  mailFrom: process.env.PORTAL_MAIL_FROM || "contact@brindavanaccounts.com",
  mailFromName: "Brindavan Accounts",
  sessionCookie: "__session",
  sessionHours: 8,
  maxUploadBytes: 100 * 1024 * 1024,
  allowedUploadExtensions: ["pdf", "jpg", "jpeg", "png", "heic", "doc", "docx", "xls", "xlsx", "csv", "ppt", "pptx", "txt", "zip"],
};
