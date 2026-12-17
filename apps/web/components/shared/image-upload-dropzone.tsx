"use client"

import { useRef, useState, type DragEvent } from "react"
import { ImagePlus, X } from "lucide-react"

import { cn } from "cn"
import { Button } from "@arogdisha/ui/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@arogdisha/ui/components/ui/field"

type ImageUploadDropzoneProps = {
  readonly id: string
  readonly name: string
  readonly label: string
  readonly hint?: string
  readonly error?: string | readonly string[]
  readonly required?: boolean
}

const MAX_SIZE_BYTES = 5 * 1024 * 1024
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"]

export function ImageUploadDropzone({
  id,
  name,
  label,
  hint = "PNG, JPG বা WebP (সর্বোচ্চ ৫ MB)",
  error,
  required = false,
}: ImageUploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [fileName, setFileName] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [localError, setLocalError] = useState<string | null>(null)

  const resolvedError =
    localError ?? (Array.isArray(error) ? error[0] : error) ?? undefined

  function handleFile(file: File | undefined) {
    if (!file) return

    if (!ACCEPTED_TYPES.includes(file.type)) {
      setLocalError("শুধুমাত্র JPG, PNG বা WebP ছবি আপলোড করা যাবে।")
      return
    }
    if (file.size > MAX_SIZE_BYTES) {
      setLocalError("ছবির আকার সর্বোচ্চ ৫ MB হতে পারবে।")
      return
    }

    setLocalError(null)
    setFileName(file.name)
    const objectUrl = URL.createObjectURL(file)
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return objectUrl
    })
  }

  function clearFile() {
    setFileName(null)
    setLocalError(null)
    setPreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
    if (inputRef.current) {
      inputRef.current.value = ""
    }
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)
    const file = event.dataTransfer.files?.[0]
    if (file && inputRef.current) {
      const dt = new DataTransfer()
      dt.items.add(file)
      inputRef.current.files = dt.files
      handleFile(file)
    }
  }

  return (
    <Field data-invalid={resolvedError ? "true" : undefined}>
      <FieldLabel htmlFor={id}>
        <span>{label}</span>
        {required ? (
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        ) : null}
      </FieldLabel>

      <input
        ref={inputRef}
        id={id}
        name={name}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={(event) => handleFile(event.target.files?.[0])}
        className="sr-only"
      />

      {previewUrl && fileName ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/40 p-3">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src={previewUrl}
              alt={fileName}
              className="size-14 shrink-0 rounded-lg border border-border object-cover"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                {fileName}
              </p>
              <p className="text-xs text-muted-foreground">ছবি সংযুক্ত হয়েছে</p>
            </div>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={clearFile}
            aria-label="ছবি সরান"
            className="text-destructive hover:text-destructive"
          >
            <X className="size-4" aria-hidden="true" />
            <span>মুছুন</span>
          </Button>
        </div>
      ) : (
        <div
          role="button"
          tabIndex={0}
          onClick={() => inputRef.current?.click()}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault()
              inputRef.current?.click()
            }
          }}
          onDragOver={(event) => {
            event.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring",
            isDragging
              ? "border-action bg-accent/60"
              : "border-border bg-muted/30 hover:border-action/60 hover:bg-muted/60",
          )}
        >
          <ImagePlus className="size-7 text-action" aria-hidden="true" />
          <div className="space-y-0.5">
            <p className="text-sm font-semibold text-primary sm:text-base">
              ছবি টেনে এনে ছাড়ুন অথবা ব্রাউজ করুন
            </p>
            <p className="text-xs text-muted-foreground sm:text-sm">{hint}</p>
          </div>
        </div>
      )}

      {hint && !resolvedError && !previewUrl ? (
        <FieldDescription className="sr-only">{hint}</FieldDescription>
      ) : null}
      {resolvedError ? (
        <FieldError aria-live="polite">{resolvedError}</FieldError>
      ) : null}
    </Field>
  )
}
