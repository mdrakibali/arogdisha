"use client"

import { useState } from "react"
import { ImageIcon, RotateCcw, Trash2, UserRound } from "lucide-react"
import { cn } from "cn"

import { adminFileUrl } from "@/lib/api-configuration"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@arogdisha/ui/components/ui/avatar"
import { Button } from "@arogdisha/ui/components/ui/button"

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

/**
 * The photo a form already has, above the field that replaces it.
 * Clicking "ছবি সরান" marks it for deletion on save (undoable before saving).
 */
export function AdminCurrentPhoto({
  fileId,
  removeName = "removePhoto",
}: {
  readonly fileId?: string | null
  readonly removeName?: string
}) {
  const [removedFor, setRemovedFor] = useState<string | null>(null)
  if (!fileId) return null
  const removed = removedFor === fileId

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-muted/40 p-3">
      <input type="hidden" name={removeName} value={removed ? "1" : "0"} />
      <AdminPhoto
        fileId={fileId}
        className={cn("h-24 w-36 transition-opacity", removed && "opacity-35")}
      />
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-sm text-muted-foreground">
          {removed
            ? "সংরক্ষণ করলে এই ছবিটি মুছে যাবে। নতুন ছবি দিলে সেটিই থাকবে।"
            : "এখন এই ছবিটা আছে। নতুন ছবি দিলে বদলে যাবে, অথবা নিচ থেকে সরিয়ে সংরক্ষণ করতে পারবেন।"}
        </p>
        {removed ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-9 gap-1.5 rounded-xl text-primary"
            onClick={() => setRemovedFor(null)}
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            আগের ছবি রাখুন
          </Button>
        ) : (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="min-h-9 gap-1.5 rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => setRemovedFor(fileId)}
          >
            <Trash2 className="size-3.5" aria-hidden="true" />
            ছবি সরান
          </Button>
        )}
      </div>
    </div>
  )
}
