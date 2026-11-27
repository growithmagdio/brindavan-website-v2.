import "server-only";

import { getGoogleDriveEnv } from "@/lib/env";
import { sanitizeDocumentFilename } from "@/lib/portal";
import { getDriveFileContent, getOrCreateDocumentFolder, trashDriveFile, uploadFileToDrive } from "@/lib/google-drive";
import type { DocumentStorageProvider, ProviderDocumentReference, UploadDocumentInput, UploadDocumentResult } from "@/lib/documents/storage";

export class GoogleDriveDocumentStorageProvider implements DocumentStorageProvider {
  readonly provider = "google_drive" as const;

  async uploadDocument(input: UploadDocumentInput): Promise<UploadDocumentResult> {
    const { rootFolderId } = getGoogleDriveEnv();
    const folderInfo = await getOrCreateDocumentFolder({
      category: input.category,
      clientFolderId: input.clientFolderId,
      clientName: input.clientName,
      rootFolderId,
      year: input.year,
    });

    const sanitizedFilename = sanitizeDocumentFilename(input.filename);
    const upload = await uploadFileToDrive({
      buffer: input.buffer,
      filename: sanitizedFilename,
      folderId: folderInfo.folderId,
      mimeType: input.mimeType,
    });

    return {
      clientFolderId: folderInfo.clientRootFolderId,
      filename: upload.name,
      providerReference: {
        clientId: input.clientId,
        gdriveFileId: upload.id,
        gdriveLink: upload.webViewLink || null,
        storageBucket: null,
        storageObjectVersion: null,
        storagePath: null,
        storageProvider: this.provider,
      },
    };
  }

  async downloadDocument(reference: ProviderDocumentReference) {
    if (!reference.gdriveFileId) {
      throw new Error("Missing Google Drive file reference for this document.");
    }

    const response = await getDriveFileContent(reference.gdriveFileId);

    if (!response.ok || !response.body) {
      throw new Error("Failed to download the file from Google Drive.");
    }

    return {
      body: response.body,
      contentType: response.headers.get("content-type"),
    };
  }

  async deleteDocument(reference: ProviderDocumentReference) {
    if (!reference.gdriveFileId) {
      throw new Error("Missing Google Drive file reference for this document.");
    }

    await trashDriveFile(reference.gdriveFileId);
  }

  async createUploadTarget(): Promise<never> {
    throw new Error("Direct browser uploads are not supported for Google Drive storage.");
  }

  async getObjectMetadata(): Promise<never> {
    throw new Error("Object metadata lookups are not supported for Google Drive storage.");
  }
}
