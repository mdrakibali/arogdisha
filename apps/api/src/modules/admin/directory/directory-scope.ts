import type { AuthUser } from "../../../types/env"

export type DirectoryActor = Pick<AuthUser, "id" | "role">
