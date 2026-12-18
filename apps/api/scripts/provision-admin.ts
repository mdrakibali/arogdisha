import "dotenv/config"
import { and, eq } from "drizzle-orm"
import { drizzle } from "drizzle-orm/node-postgres"
import { Client } from "pg"

import { accounts, auditEvents, users } from "../src/db/schema"
import { serializeAdminGovernance } from "../src/modules/admin/admin-governance"

async function provisionAdmin() {
  const databaseUrl = process.env.DATABASE_URL
  const targetEmail = process.env.PROVISION_ADMIN_EMAIL?.trim().toLowerCase()

  if (!databaseUrl || !targetEmail) {
    console.error("DATABASE_URL and PROVISION_ADMIN_EMAIL are required.")
    process.exitCode = 1
    return
  }

  const client = new Client({ connectionString: databaseUrl })

  try {
    await client.connect()
    const db = drizzle(client)
    const result = await db.transaction(async (tx) => {
      await serializeAdminGovernance(tx)
      const [existing] = await tx
        .select({ id: users.id, role: users.role })
        .from(users)
        .innerJoin(
          accounts,
          and(eq(accounts.userId, users.id), eq(accounts.providerId, "google")),
        )
        .where(
          and(
            eq(users.email, targetEmail),
            eq(users.emailVerified, true),
            eq(users.status, "ACTIVE"),
          ),
        )
        .limit(1)

      if (!existing) return "ineligible"
      if (existing.role === "ADMIN") return "already-admin"

      await tx
        .update(users)
        .set({ role: "ADMIN", updatedAt: new Date() })
        .where(eq(users.id, existing.id))

      await tx.insert(auditEvents).values({
        actorUserId: existing.id,
        action: "ADMIN_PROVISIONED",
        entityType: "user",
        entityId: existing.id,
      })

      return "promoted"
    })

    if (result === "ineligible") {
      console.error(
        "[provision-admin] An active account with a verified Google sign-in is required.",
      )
      process.exitCode = 1
    } else if (result === "already-admin") {
      console.info(
        "[provision-admin] The selected user already has the ADMIN role.",
      )
    } else {
      console.info("[provision-admin] Promoted the selected user to ADMIN.")
    }
  } finally {
    await client.end()
  }
}

provisionAdmin().catch(() => {
  console.error("[provision-admin] Database operation failed.")
  process.exitCode = 1
})
