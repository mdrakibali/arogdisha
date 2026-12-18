import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"

import type { Database } from "../../db"
import * as schema from "../../db/schema"
import type { Bindings } from "../../types/env"
import { resolveTrustedOrigins } from "./auth.config"

export function createAuth(env: Bindings, db: Database) {
  const isProd = (env.APP_ENV ?? "development") === "production"
  const secret = env.BETTER_AUTH_SECRET
  const baseURL = env.BETTER_AUTH_URL ?? "http://127.0.0.1:8787"

  if (isProd && !secret) {
    throw new Error("[Auth] BETTER_AUTH_SECRET is required in production.")
  }

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: schema.users,
        session: schema.sessions,
        account: schema.accounts,
        verification: schema.verifications,
      },
    }),
    secret: secret ?? "dev-only-better-auth-secret-32-chars",
    baseURL,
    trustedOrigins: resolveTrustedOrigins(env),
    socialProviders:
      env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: env.GOOGLE_CLIENT_ID,
              clientSecret: env.GOOGLE_CLIENT_SECRET,
            },
          }
        : undefined,
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
      cookieCache: {
        enabled: false,
      },
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "USER",
          input: false,
        },
        status: {
          type: "string",
          required: false,
          defaultValue: "ACTIVE",
          input: false,
        },
      },
    },
    advanced: {
      database: {
        generateId: () => crypto.randomUUID(),
      },
      ipAddress: {
        ipAddressHeaders: ["cf-connecting-ip"],
      },
      defaultCookieAttributes: {
        httpOnly: true,
        secure: isProd,
        sameSite: "lax",
        path: "/",
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => ({
            data: {
              ...user,
              role: "USER",
              status: "ACTIVE",
            },
          }),
        },
        update: {
          before: async (user) => {
            const safeUser = { ...user } as Record<string, unknown>
            delete safeUser.role
            delete safeUser.status
            return { data: safeUser }
          },
        },
      },
    },
  })
}

