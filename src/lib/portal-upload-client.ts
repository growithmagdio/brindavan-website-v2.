import type { Enums } from "@/lib/supabase/database.types";

type SignResponse = {
  error?: string;
  storagePath?: string;
  uploadUrl?: string;
};

type FinalizeResponse = {
  error?: string;
  success?: boolean;
};

async function postJson<T>(url: string, body: unknown): Promise<{ ok: boolean; body: T | null }> {
  const response = await fetch(url, {
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
    method: "POST",
  });

  return {
    body: (await response.json().catch(() => null)) as T | null,
    ok: response.ok,
  };
}

// PUTs straight to the signed Supabase Storage URL so large files never pass
// through a serverless function body (capped at 4.5 MB on Vercel). XHR rather
// than fetch because fetch has no upload progress events.
function putToSignedUrl(uploadUrl: string, file: File, onProgress: (percent: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const formData = new FormData();
    formData.append("cacheControl", "3600");
    formData.append("", file);

    const request = new XMLHttpRequest();
    request.open("PUT", uploadUrl);
    request.setRequestHeader("x-upsert", "false");

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    request.onload = () => {
      if (request.status >= 200 && request.status < 300) {
        resolve();
        return;
      }

      reject(new Error("Upload to secure storage failed."));
    };

    request.onerror = () => reject(new Error("Upload failed."));
    request.send(formData);
  });
}

export async function uploadPortalDocument(
  file: File,
  category: Enums<"document_category">,
  onProgress: (percent: number) => void,
): Promise<void> {
  const signed = await postJson<SignResponse>("/api/documents/upload/sign", {
    category,
    filename: file.name,
    mimeType: file.type,
    size: file.size,
  });

  if (!signed.ok || !signed.body?.uploadUrl || !signed.body.storagePath) {
    throw new Error(signed.body?.error || "Upload failed.");
  }

  await putToSignedUrl(signed.body.uploadUrl, file, onProgress);

  const finalized = await postJson<FinalizeResponse>("/api/documents/upload", {
    originalFilename: file.name,
    storagePath: signed.body.storagePath,
  });

  if (!finalized.ok || !finalized.body?.success) {
    throw new Error(finalized.body?.error || "Upload failed.");
  }
}
