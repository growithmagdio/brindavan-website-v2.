import "server-only";

import { createSign } from "node:crypto";
import { getGoogleDriveEnv } from "@/lib/env";
import { DOCUMENT_CATEGORY_LABELS } from "@/lib/portal";
import type { Enums } from "@/lib/supabase/database.types";

const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
const GOOGLE_DRIVE_API_BASE_URL = "https://www.googleapis.com/drive/v3";
const GOOGLE_DRIVE_UPLOAD_URL = "https://www.googleapis.com/upload/drive/v3/files";
const GOOGLE_DRIVE_FOLDER_MIME_TYPE = "application/vnd.google-apps.folder";

let cachedAccessToken:
  | {
      token: string;
      expiresAt: number;
    }
  | null = null;

function toBase64Url(value: Buffer | string) {
  const base64 = Buffer.isBuffer(value) ? value.toString("base64") : Buffer.from(value).toString("base64");
  return base64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function escapeDriveQueryValue(value: string) {
  return value.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}

async function getGoogleAccessToken() {
  if (cachedAccessToken && cachedAccessToken.expiresAt > Date.now() + 60_000) {
    return cachedAccessToken.token;
  }

  const { serviceAccountEmail, privateKey } = getGoogleDriveEnv();
  const issuedAt = Math.floor(Date.now() / 1000);
  const header = {
    alg: "RS256",
    typ: "JWT",
  };
  const payload = {
    iss: serviceAccountEmail,
    scope: "https://www.googleapis.com/auth/drive",
    aud: GOOGLE_TOKEN_URL,
    exp: issuedAt + 3600,
    iat: issuedAt,
  };

  const unsignedToken = `${toBase64Url(JSON.stringify(header))}.${toBase64Url(JSON.stringify(payload))}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsignedToken);
  const signature = signer.sign(privateKey);
  const assertion = `${unsignedToken}.${toBase64Url(signature)}`;

  const response = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to authenticate with Google Drive.");
  }

  const tokenPayload = (await response.json()) as {
    access_token: string;
    expires_in: number;
  };

  cachedAccessToken = {
    token: tokenPayload.access_token,
    expiresAt: Date.now() + tokenPayload.expires_in * 1000,
  };

  return tokenPayload.access_token;
}

async function driveFetch(path: string, init?: RequestInit, query?: Record<string, string>) {
  const token = await getGoogleAccessToken();
  const url = new URL(`${GOOGLE_DRIVE_API_BASE_URL}/${path}`);

  url.searchParams.set("supportsAllDrives", "true");
  url.searchParams.set("includeItemsFromAllDrives", "true");

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      url.searchParams.set(key, value);
    });
  }

  const response = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(init?.headers || {}),
    },
  });

  return response;
}

async function getFolderByName(parentId: string, name: string) {
  const response = await driveFetch("files", undefined, {
    q: [
      `'${escapeDriveQueryValue(parentId)}' in parents`,
      `mimeType='${GOOGLE_DRIVE_FOLDER_MIME_TYPE}'`,
      `name='${escapeDriveQueryValue(name)}'`,
      "trashed=false",
    ].join(" and "),
    fields: "files(id, name)",
    pageSize: "1",
  });

  if (!response.ok) {
    throw new Error("Failed to inspect Google Drive folders.");
  }

  const payload = (await response.json()) as {
    files?: Array<{
      id: string;
      name: string;
    }>;
  };

  return payload.files?.[0] || null;
}

async function createFolder(parentId: string, name: string) {
  const token = await getGoogleAccessToken();
  const response = await fetch(`${GOOGLE_DRIVE_API_BASE_URL}/files?supportsAllDrives=true&fields=id,name`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name,
      mimeType: GOOGLE_DRIVE_FOLDER_MIME_TYPE,
      parents: [parentId],
    }),
  });

  if (!response.ok) {
    throw new Error(`Failed to create folder "${name}" in Google Drive.`);
  }

  return (await response.json()) as {
    id: string;
    name: string;
  };
}

async function ensureFolder(parentId: string, name: string) {
  const existingFolder = await getFolderByName(parentId, name);

  if (existingFolder) {
    return existingFolder.id;
  }

  const createdFolder = await createFolder(parentId, name);
  return createdFolder.id;
}

export async function getOrCreateDocumentFolder(options: {
  category: Enums<"document_category">;
  clientFolderId?: string | null;
  clientName: string;
  rootFolderId: string;
  year: number;
}) {
  const clientRootFolderId = options.clientFolderId || (await ensureFolder(options.rootFolderId, options.clientName));
  const yearFolderId = await ensureFolder(clientRootFolderId, String(options.year));
  const categoryFolderId = await ensureFolder(yearFolderId, DOCUMENT_CATEGORY_LABELS[options.category]);

  return {
    clientRootFolderId,
    folderId: categoryFolderId,
  };
}

export async function uploadFileToDrive(options: {
  buffer: Buffer;
  filename: string;
  folderId: string;
  mimeType: string;
}) {
  const token = await getGoogleAccessToken();
  const boundary = `brindavan_${Date.now()}`;
  const metadata = {
    name: options.filename,
    parents: [options.folderId],
  };
  const prefix = Buffer.from(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n--${boundary}\r\nContent-Type: ${options.mimeType}\r\n\r\n`,
  );
  const suffix = Buffer.from(`\r\n--${boundary}--`);
  const response = await fetch(
    `${GOOGLE_DRIVE_UPLOAD_URL}?uploadType=multipart&supportsAllDrives=true&fields=id,name,webViewLink,mimeType,size`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": `multipart/related; boundary=${boundary}`,
      },
      body: Buffer.concat([prefix, options.buffer, suffix]),
    },
  );

  if (!response.ok) {
    throw new Error("Failed to upload the file to Google Drive.");
  }

  return (await response.json()) as {
    id: string;
    mimeType: string;
    name: string;
    size?: string;
    webViewLink?: string;
  };
}

export async function getDriveFileContent(fileId: string) {
  return driveFetch(`files/${fileId}`, undefined, {
    alt: "media",
  });
}

export async function trashDriveFile(fileId: string) {
  const response = await driveFetch(`files/${fileId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      trashed: true,
    }),
  });

  if (!response.ok) {
    throw new Error("Failed to move the file to Google Drive trash.");
  }
}
