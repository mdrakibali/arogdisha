import "dotenv/config"
import { eq } from "drizzle-orm"
import { drizzle } from "drizzle-orm/node-postgres"
import { Client } from "pg"

import { auditEvents, users } from "../src/db/schema"

async function provisionAdmin() {
  const databaseUrl = process.env.DATABASE_URL
  const targetEmail = process.env.PROVISION_ADMIN_EMAIL?.trim().toLowerCase()

  if (!databaseUrl || !targetEmail) {
    throw new Error(
      "DATABASE_URL and PROVISION_ADMIN_EMAIL environment variables are required.",
    )
  }

  const client = new Client({ connectionString: databaseUrl })
  await client.connect()

  try {
    const db = drizzle(client)
    await db.transaction(async (tx) => {
      const [existing] = await tx
        .select({ id: users.id, role: users.role, status: users.status })
        .from(users)
        .where(eq(users.email, targetEmail))
        .limit(1)

      if (!existing) {
        throw new Error(
          `No verified user found for ${targetEmail}. User must sign in with Google OAuth first.`,
        )
      }

      if (existing.role === "ADMIN") {
        console.info("[provision-admin] User is already ADMIN (idempotent).")
        return
      }

      await tx
        .update(users)
        .set({ role: "ADMIN", status: "ACTIVE", updatedAt: new Date() })
        .where(eq(users.id, existing.id))

      await tx.insert(auditEvents).values({
        actorUserId: existing.id,
        action: "ADMIN_PROVISIONED",
        entityType: "user",
        entityId: existing.id,
      })

      console.info("[provision-admin] Promoted verified user to ADMIN.")
    })
  } finally {
    await client.end()
  }
}

provisionAdmin().catch((error: unknown) => {
  console.error(
    "[provision-admin] Failed:",
    error instanceof Error ? error.message : "Unknown error",
  )
  process.exit(1)
})

