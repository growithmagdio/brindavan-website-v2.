"use client";

import { useRef, useState } from "react";
import {
  ALLOWED_DOCUMENT_MIME_TYPES,
  DOCUMENT_CATEGORY_LABELS,
  MAX_DOCUMENT_SIZE_BYTES,
  formatBytes,
  isAllowedDocumentMimeType,
} from "@/lib/portal";
import { uploadPortalDocument } from "@/lib/portal-upload-client";
import { Icon } from "@/components/dashboard/icons";
import { Alert, Card, buttonSizes, buttonStyles, inputStyles } from "@/components/dashboard/ui";

type DocumentUploadZoneProps = {
  disabled?: boolean;
  onUploadComplete: () => Promise<void> | void;
};

export function DocumentUploadZone({ disabled = false, onUploadComplete }: DocumentUploadZoneProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [category, setCategory] = useState<keyof typeof DOCUMENT_CATEGORY_LABELS>("bank_statements");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  function validateSelectedFile(nextFile: File) {
    if (!isAllowedDocumentMimeType(nextFile.type)) {
      return "Unsupported file type. Upload a PDF, JPG, PNG, XLSX, or DOCX file.";
    }

    if (nextFile.size > MAX_DOCUMENT_SIZE_BYTES) {
      return "Files must be 25MB or smaller.";
    }

    return null;
  }

  function assignFile(nextFile: File | null) {
    setError(null);
    setSuccess(null);

    if (!nextFile) {
      setFile(null);
      return;
    }

    const validationError = validateSelectedFile(nextFile);
    if (validationError) {
      setFile(null);
      setError(validationError);
      return;
    }

    setFile(nextFile);
  }

  async function submitUpload() {
    if (!file || disabled) {
      return;
    }

    setIsUploading(true);
    setError(null);
    setSuccess(null);
    setProgress(0);

    try {
      await uploadPortalDocument(file, category, setProgress);

      setSuccess("Document uploaded successfully.");
      setFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      await onUploadComplete();
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed.");
    } finally {
      setIsUploading(false);
    }
  }

  const disabledZone = disabled || isUploading;

  return (
    <Card
      title="Upload a document"
      description="Files go straight into Brindavan's encrypted portal storage and are indexed for your accountant."
      action={
        <label className="block w-full min-w-[220px] sm:w-auto">
          <span className="sr-only sm:not-sr-only sm:mb-1.5 sm:block sm:font-sans sm:text-xs sm:font-medium sm:text-fg-muted">Category</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value as keyof typeof DOCUMENT_CATEGORY_LABELS)}
            className={inputStyles}
          >
            {Object.entries(DOCUMENT_CATEGORY_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
      }
    >
      <button
        type="button"
        disabled={disabledZone}
        onClick={() => fileInputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabledZone) {
            setIsDragging(true);
          }
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setIsDragging(false);
          if (disabledZone) {
            return;
          }

          assignFile(event.dataTransfer.files.item(0));
        }}
        className={`focus-ring group relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-[border-color,background-color,transform] duration-200 ${
          isDragging ? "scale-[1.01] border-primary bg-primary-soft" : "border-line-strong bg-surface-2 hover:border-primary/50 hover:bg-primary-soft/50"
        } ${disabledZone ? "cursor-not-allowed opacity-60" : ""}`}
      >
        <input
          ref={fileInputRef}
          type="file"
          hidden
          accept={ALLOWED_DOCUMENT_MIME_TYPES.join(",")}
          onChange={(event) => assignFile(event.target.files?.item(0) || null)}
        />
        <span
          className={`grid h-12 w-12 place-items-center rounded-2xl bg-surface text-primary shadow-elev-2 transition-transform duration-300 ease-out-expo ${
            isDragging ? "-translate-y-1 scale-110" : "group-hover:-translate-y-0.5"
          }`}
        >
          <Icon name="upload" size={22} />
        </span>
        <span className="mt-4 font-sans text-sm font-semibold text-fg">{isDragging ? "Drop to attach" : "Drag and drop a file here"}</span>
        <span className="mt-1 font-sans text-sm text-fg-muted">
          or <span className="font-medium text-primary">browse your device</span>
        </span>
        <span className="mt-3 font-sans text-xs text-fg-subtle">PDF, JPG, PNG, XLSX or DOCX · up to 25 MB</span>
      </button>

      {file ? (
        <div className="enter mt-4 flex items-center gap-3 rounded-xl border border-line bg-surface-2 px-3.5 py-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary-soft text-primary">
            <Icon name="file" size={18} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-sans text-sm font-semibold text-fg">{file.name}</span>
            <span className="block font-sans text-xs text-fg-subtle">
              {formatBytes(file.size)} · {DOCUMENT_CATEGORY_LABELS[category]}
            </span>
          </span>
          {!isUploading ? (
            <button
              type="button"
              onClick={() => {
                setFile(null);
                if (fileInputRef.current) fileInputRef.current.value = "";
              }}
              className={`${buttonStyles.ghost} ${buttonSizes.icon}`}
              aria-label="Remove selected file"
            >
              <Icon name="close" size={16} />
            </button>
          ) : null}
        </div>
      ) : null}

      {isUploading ? (
        <div className="mt-4" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress} aria-label="Upload progress">
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-3">
            <div className="h-full rounded-full bg-primary transition-[width] duration-300 ease-out" style={{ width: `${Math.max(progress, 3)}%` }} />
          </div>
          <p className="mt-2 font-sans text-xs tabular-nums text-fg-subtle">{progress}% uploaded</p>
        </div>
      ) : null}

      {error ? (
        <div className="mt-4">
          <Alert tone="danger">{error}</Alert>
        </div>
      ) : null}

      {success ? (
        <div className="mt-4">
          <Alert tone="success">{success}</Alert>
        </div>
      ) : null}

      <div className="mt-5 flex items-center justify-between gap-3">
        <p className="hidden font-sans text-xs text-fg-subtle sm:flex sm:items-center sm:gap-1.5">
          <Icon name="lock" size={13} />
          Encrypted in transit and at rest
        </p>
        <button type="button" onClick={submitUpload} disabled={!file || disabled || isUploading} className={`${buttonStyles.primary} ${buttonSizes.md} ml-auto`}>
          {isUploading ? "Uploading..." : "Upload document"}
        </button>
      </div>
    </Card>
  );
}
