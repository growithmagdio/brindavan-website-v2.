import "server-only";

import type { Enums } from "@/lib/supabase/database.types";
import { isDocumentCategory, sanitizeDocumentFilename } from "@/lib/portal";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  DocumentStorageProvider,
  DocumentUploadTarget,
  ProviderDocumentReference,
  StoredObjectMetadata,
  UploadDocumentInput,
  UploadDocumentResult,
  UploadTargetInput,
} from "@/lib/documents/storage";

type SupabaseDocumentStorageProviderOptions = {
  bucket: string;
};

function getClientStoragePrefix(clientId: string) {
  return `client/${clientId}/`;
}

const UUID_PATTERN = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

export type ParsedClientStoragePath = {
  category: Enums<"document_category">;
  documentId: string;
  filename: string;
  year: number;
};

// Inverse of buildStoragePath: only accepts the exact layout issued for this client.
export function parseClientStoragePath(clientId: string, storagePath: string): ParsedClientStoragePath | null {
  const prefix = getClientStoragePrefix(clientId);

  if (!storagePath.startsWith(prefix) || storagePath.includes("..")) {
    return null;
  }

  const match = storagePath
    .slice(prefix.length)
    .match(new RegExp(`^(\\d{4})/([a-z_]+)/(${UUID_PATTERN})-([^/]+)$`));

  if (!match || !isDocumentCategory(match[2])) {
    return null;
  }

  return {
    category: match[2],
    documentId: match[3],
    filename: match[4],
    year: Number(match[1]),
  };
}

function buildStoragePath(input: UploadTargetInput) {
  const sanitizedFilename = sanitizeDocumentFilename(input.filename);

  return {
    path: `${getClientStoragePrefix(input.clientId)}${input.year}/${input.category}/${input.documentId}-${sanitizedFilename}`,
    sanitizedFilename,
  };
}

export class SupabaseDocumentStorageProvider implements DocumentStorageProvider {
  readonly provider = "supabase" as const;

  constructor(private readonly options: SupabaseDocumentStorageProviderOptions) {}

  // Storage calls run with the service-role key, so the object must sit inside the
  // owning client's prefix in the configured bucket regardless of what the row says.
  private getAuthorizedObject(reference: ProviderDocumentReference) {
    const { clientId, storageBucket, storagePath } = reference;

    if (!storageBucket || !storagePath) {
      throw new Error("Missing Supabase Storage reference for this document.");
    }

    if (
      storageBucket !== this.options.bucket ||
      !storagePath.startsWith(getClientStoragePrefix(clientId)) ||
      storagePath.includes("..")
    ) {
      throw new Error("Storage reference does not belong to this document's client.");
    }

    return { bucket: storageBucket, path: storagePath };
  }

  async uploadDocument(input: UploadDocumentInput): Promise<UploadDocumentResult> {
    const supabase = createSupabaseAdminClient();
    const { path, sanitizedFilename } = buildStoragePath(input);
    const { error } = await supabase.storage.from(this.options.bucket).upload(path, input.buffer, {
      contentType: input.mimeType,
      upsert: false,
    });

    if (error) {
      throw new Error(`Failed to upload the file to Supabase Storage: ${error.message}`);
    }

    return {
      filename: sanitizedFilename,
      providerReference: {
        clientId: input.clientId,
        gdriveFileId: null,
        gdriveLink: null,
        storageBucket: this.options.bucket,
        storageObjectVersion: null,
        storagePath: path,
        storageProvider: this.provider,
      },
    };
  }

  async createUploadTarget(input: UploadTargetInput): Promise<DocumentUploadTarget> {
    const supabase = createSupabaseAdminClient();
    const { path, sanitizedFilename } = buildStoragePath(input);
    const { data, error } = await supabase.storage.from(this.options.bucket).createSignedUploadUrl(path);

    if (error || !data) {
      throw new Error(`Failed to prepare a Supabase Storage upload: ${error?.message || "no upload URL returned"}`);
    }

    return {
      filename: sanitizedFilename,
      providerReference: {
        clientId: input.clientId,
        gdriveFileId: null,
        gdriveLink: null,
        storageBucket: this.options.bucket,
        storageObjectVersion: null,
        storagePath: path,
        storageProvider: this.provider,
      },
      token: data.token,
      uploadUrl: data.signedUrl,
    };
  }

  async getObjectMetadata(reference: ProviderDocumentReference): Promise<StoredObjectMetadata | null> {
    const { bucket, path } = this.getAuthorizedObject(reference);
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase.storage.from(bucket).info(path);

    if (error || !data) {
      return null;
    }

    return {
      contentType: data.contentType ?? null,
      size: data.size ?? 0,
      version: data.version ?? null,
    };
  }

  async downloadDocument(reference: ProviderDocumentReference) {
    const { bucket, path } = this.getAuthorizedObject(reference);
    const supabase = createSupabaseAdminClient();
    const { data, error } = await supabase.storage.from(bucket).download(path);

    if (error || !data) {
      throw new Error(error?.message || "Failed to download the file from Supabase Storage.");
    }

    return {
      body: data,
      contentType: data.type || null,
    };
  }

  async deleteDocument(reference: ProviderDocumentReference) {
    const { bucket, path } = this.getAuthorizedObject(reference);
    const supabase = createSupabaseAdminClient();
    const { error } = await supabase.storage.from(bucket).remove([path]);

    if (error) {
      throw new Error(`Failed to delete the file from Supabase Storage: ${error.message}`);
    }
  }
}
