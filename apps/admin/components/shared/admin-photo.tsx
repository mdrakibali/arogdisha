"use client"

import { useState } from "react"
import { ImageIcon, UserRound } from "lucide-react"
import { cn } from "cn"

import { adminFileUrl } from "@/lib/api-configuration"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@arogdisha/ui/components/ui/avatar"

/** A user's Google photo, with graceful fallback when absent or blocked. */
export function AdminUserAvatar({
  name,
  image,
  className,
}: {
  readonly name: string
  readonly image?: string | null
  readonly className?: string
}) {
  const initial = name.trim().slice(0, 1).toUpperCase()
  return (
    <Avatar
      className={cn("size-10 shrink-0 rounded-full", className)}
      aria-hidden="true"
    >
      {image ? (
        <AvatarImage src={image} alt="" referrerPolicy="no-referrer" />
      ) : null}
      <AvatarFallback className="bg-accent text-sm font-bold text-primary">
        {initial || <UserRound className="size-4" />}
      </AvatarFallback>
    </Avatar>
  )
}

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
