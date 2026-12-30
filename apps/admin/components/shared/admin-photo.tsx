"use client"

import { useState } from "react"
import { ImageIcon } from "lucide-react"
import { cn } from "cn"

import { adminFileUrl } from "@/lib/api-configuration"

/**
 * An uploaded photo, also of a record that is not published yet. The name
 * always stands beside it, so it is decorative here.
 */
export function AdminPhoto({
  fileId,
  className,
}: {
  readonly fileId?: string | null
  readonly className?: string
}) {
  const [failedId, setFailedId] = useState<string>()
  return (
    <span
      className={cn(
        "flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-accent text-muted-foreground",
        className,
      )}
    >
      {fileId && fileId !== failedId ? (
        // The API checks the admin's session, so no image service can fetch it.
        <img
          src={adminFileUrl(fileId)}
          alt=""
          loading="lazy"
          className="size-full object-cover"
          onError={() => setFailedId(fileId)}
          // A photo can fail before React listens for it.
          ref={(image) => {
            if (image?.complete && image.naturalWidth === 0) setFailedId(fileId)
          }}
        />
      ) : (
        <ImageIcon className="size-5" aria-hidden="true" />
      )}
    </span>
  )
}

/** The photo a form already has, above the field that replaces it. */
export function AdminCurrentPhoto({
  fileId,
}: {
  readonly fileId?: string | null
}) {
  if (!fileId) return null
  return (
    <div className="flex items-center gap-3">
      <AdminPhoto fileId={fileId} className="h-24 w-36" />
      <p className="text-sm text-muted-foreground">
        এখন এই ছবিটা আছে। নতুন ছবি দিলে এটা বদলে যাবে।
      </p>
    </div>
  )
}
