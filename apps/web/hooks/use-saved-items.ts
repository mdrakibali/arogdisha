"use client"

import { useSyncExternalStore } from "react"
import type { SavedItem, SavedItemInput } from "@arogdisha/contracts"

import { socialClient } from "@/lib/social-client"

export type SavedState = {
  readonly status: "loading" | "ready" | "error"
  readonly items: readonly SavedItem[]
}

const initial: SavedState = { status: "loading", items: [] }
let state = initial
const listeners = new Set<() => void>()

function set(next: SavedState) {
  state = next
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** The list lives in the person's account, so every device shows the same. */
export function useSavedItems() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => initial,
  )
}

export async function loadSavedItems() {
  try {
    set({ status: "ready", items: (await socialClient.listSaved()).data })
  } catch {
    set({ ...state, status: "error" })
  }
}

export async function saveItem(input: SavedItemInput) {
  set({ status: "ready", items: (await socialClient.save(input)).data })
}

export async function removeItem({ entityType, entityId }: SavedItemInput) {
  const { data } = await socialClient.unsave(entityType, entityId)
  set({ status: "ready", items: data })
}
