"use client"

import { PersonMark } from "@/components/community/person-mark"
import {
  useAccountName,
  useAccountPhoto,
} from "@/components/shared/account-provider"
import { PersonPhoto } from "@/components/shared/person-photo"

/** The signed-in person beside the box they write in. */
export function MyMark({ className }: { readonly className?: string }) {
  const name = useAccountName()
  const image = useAccountPhoto()
  return name ? (
    <PersonPhoto name={name} image={image} className={className} />
  ) : (
    <PersonMark name={null} className={className} />
  )
}
