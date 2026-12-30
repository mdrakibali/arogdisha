"use client"

import { useRef, useState, type DragEvent } from "react"
import { ImagePlus, X } from "lucide-react"

import { cn } from "cn"
import { shrinkPhoto } from "../../lib/shrink-photo"
import { Button } from "../ui/button"
import { Field, FieldDescription, FieldError, FieldLabel } from "../ui/field"

export type ImageUploadDropzoneProps = {
  readonly id: string
  readonly name: string
  readonly label: string
  readonly hint?: string
  readonly error?: string | readonly string[]
  readonly required?: boolean
  readonly multiple?: boolean
  readonly maxFiles?: number
  readonly allowSvg?: boolean
}

interface PreviewEntry {
  readonly id: string
  readonly name: string
  readonly url: string
  readonly file: File
}

const MAX_SIZE_BYTES = 5 * 1024 * 1024
const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"]

export function ImageUploadDropzone({
  id,
  name,
  label,
  hint,
  error,
  required = false,
  multiple = false,
  maxFiles = 5,
  allowSvg = false,
}: ImageUploadDropzoneProps) {
  const acceptedTypes = allowSvg
    ? [...ACCEPTED_TYPES, "image/svg+xml"]
    : ACCEPTED_TYPES
  const resolvedHint =
    hint ??
    (allowSvg
      ? "PNG, JPG, WebP বা SVG। বড় ছবি নিজে থেকেই ছোট হয়ে যাবে।"
      : "PNG, JPG বা WebP। বড় ছবি নিজে থেকেই ছোট হয়ে যাবে।")
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [previews, setPreviews] = useState<readonly PreviewEntry[]>([])
  const [localError, setLocalError] = useState<string | null>(null)

  const resolvedError =
    localError ?? (Array.isArray(error) ? error[0] : error) ?? undefined
  const limit = multiple ? maxFiles : 1

  // The input is what the form sends. Dropped and removed files must reach it.
  function show(entries: readonly PreviewEntry[]) {
    const transfer = new DataTransfer()
    for (const { file } of entries) transfer.items.add(file)
    if (inputRef.current) inputRef.current.files = transfer.files
    setPreviews(entries)
  }

  async function handleFiles(fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return

    const nextEntries: PreviewEntry[] = []
    // The browser empties the list once this function waits.
    for (const original of Array.from(fileList)) {
      if (!acceptedTypes.includes(original.type)) {
        setLocalError(
          allowSvg
            ? "শুধুমাত্র JPG, PNG, WebP বা SVG ছবি আপলোড করা যাবে।"
            : "শুধুমাত্র JPG, PNG বা WebP ছবি আপলোড করা যাবে।",
        )
        show(previews)
        return
      }
      const file = await shrinkPhoto(original).catch(() => null)
      if (!file) {
        setLocalError("ছবিটি খোলা যায়নি। অন্য একটি ছবি দিন।")
        show(previews)
        return
      }
      if (file.size > MAX_SIZE_BYTES) {
        setLocalError("প্রতিটি ছবির আকার সর্বোচ্চ ৫ MB হতে পারবে।")
        show(previews)
        return
      }
      const url = URL.createObjectURL(file)
      nextEntries.push({ id: url, name: file.name, url, file })
    }

    const combined = multiple ? [...previews, ...nextEntries] : nextEntries
    const shown = combined.slice(0, limit)
    for (const { id, url } of [...previews, ...nextEntries])
      if (!shown.some((entry) => entry.id === id)) URL.revokeObjectURL(url)
    setLocalError(
      multiple && combined.length > limit
        ? `সর্বোচ্চ ${limit}টি ছবি সংযুক্ত করা যাবে।`
        : null,
    )
    show(shown)
  }

  function removeItem(targetId: string) {
    setLocalError(null)
    const target = previews.find((item) => item.id === targetId)
    if (target) URL.revokeObjectURL(target.url)
    show(previews.filter((item) => item.id !== targetId))
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault()
    setIsDragging(false)
    if (event.dataTransfer.files?.length) {
      void handleFiles(event.dataTransfer.files)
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
        multiple={multiple}
        accept={
          allowSvg
            ? "image/jpeg,image/png,image/webp,image/svg+xml"
            : "image/jpeg,image/png,image/webp"
        }
        onChange={(event) => void handleFiles(event.target.files)}
        className="sr-only"
      />

      {previews.length > 0 ? (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {previews.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-2.5 rounded-xl border border-border bg-muted/40 p-2.5"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <img
                    src={item.url}
                    alt={item.name}
                    className="size-12 shrink-0 rounded-lg border border-border object-cover"
                  />
                  <p className="truncate text-xs font-medium text-foreground sm:text-sm">
                    {item.name}
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => removeItem(item.id)}
                  aria-label={`${item.name} সরান`}
                  className="shrink-0 text-destructive hover:text-destructive"
                >
                  <X className="size-4" aria-hidden="true" />
                </Button>
              </div>
            ))}
          </div>

          {multiple && previews.length < limit ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="gap-1.5 text-primary"
              onClick={() => inputRef.current?.click()}
            >
              <ImagePlus className="size-4" aria-hidden="true" />
              <span>
                আরও ছবি যোগ করুন ({previews.length}/{limit})
              </span>
            </Button>
          ) : null}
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
              {multiple
                ? "একাধিক ছবি টেনে এনে ছাড়ুন অথবা ব্রাউজ করুন"
                : "ছবি টেনে এনে ছাড়ুন অথবা ব্রাউজ করুন"}
            </p>
            <p className="text-xs text-muted-foreground sm:text-sm">
              {resolvedHint}
            </p>
          </div>
        </div>
      )}

      {resolvedHint && !resolvedError && previews.length === 0 ? (
        <FieldDescription className="sr-only">{resolvedHint}</FieldDescription>
      ) : null}
      {resolvedError ? (
        <FieldError aria-live="polite">{resolvedError}</FieldError>
      ) : null}
    </Field>
  )
}
