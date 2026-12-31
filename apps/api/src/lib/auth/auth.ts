import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { APIError, createAuthMiddleware } from "better-auth/api"
import { bearer } from "better-auth/plugins/bearer"
import { jwt } from "better-auth/plugins/jwt"
import { openAPI } from "better-auth/plugins/open-api"
import { eq } from "drizzle-orm"

import type { Database } from "../../db"
import * as schema from "../../db/schema"
import type { Bindings } from "../../types/env"
import {
  isDeployedAuth,
  isTrustedAuthRedirect,
  resolveAuthOrigin,
  resolveTrustedOrigins,
} from "./auth.config"

export const AUTH_BASE_PATH = "/api/auth"
export const JWT_LIFETIME_SECONDS = 300
export const JWKS_GRACE_SECONDS = 600

export function createAuth(
  env: Bindings,
  db: Database,
  sessionOrigin?: string,
) {
  const deployed = isDeployedAuth(env)
  const secret = env.BETTER_AUTH_SECRET
  const apiOrigin = resolveAuthOrigin(env)
  const baseURL = sessionOrigin ?? apiOrigin
  const trustedOrigins = resolveTrustedOrigins(env)

  if ((deployed || secret) && (!secret || secret.length < 32)) {
    throw new Error(
      "[Auth] BETTER_AUTH_SECRET must contain at least 32 characters.",
    )
  }
  if (Boolean(env.GOOGLE_CLIENT_ID) !== Boolean(env.GOOGLE_CLIENT_SECRET)) {
    throw new Error(
      "[Auth] Both Google OAuth credentials are required together.",
    )
  }

  return betterAuth({
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: schema.users,
        session: schema.sessions,
        account: schema.accounts,
        verification: schema.verifications,
        jwks: schema.jwks,
      },
    }),
    // Only reachable outside deployed environments: deployed auth throws above
    // when the secret is missing or shorter than 32 characters.
    secret: secret ?? "dev-only-better-auth-secret-32-chars",
    baseURL,
    basePath: AUTH_BASE_PATH,
    trustedOrigins,
    logger: { disabled: true },
    onAPIError: {
      onError: (error) => {
        const status =
          error instanceof APIError ? error.statusCode : undefined
        const code =
          error instanceof APIError
            ? (error.body as { code?: unknown } | undefined)?.code
            : undefined
        console.error("Better Auth request failed", {
          status: status ?? "unknown",
          code: typeof code === "string" ? code : "unknown",
        })
      },
    },
    hooks: {
      before: createAuthMiddleware(async (ctx) => {
        if (ctx.path !== "/sign-in/social") return
        if (ctx.body?.scopes?.length) {
          throw new APIError("BAD_REQUEST", {
            message: "Custom OAuth scopes are disabled.",
          })
        }
        for (const name of [
          "callbackURL",
          "errorCallbackURL",
          "newUserCallbackURL",
        ]) {
          const target: unknown = ctx.body?.[name]
          if (
            typeof target === "string" &&
            !isTrustedAuthRedirect(target, baseURL, trustedOrigins)
          ) {
            throw new APIError("FORBIDDEN", {
              message: "Invalid OAuth callback URL.",
            })
          }
        }
      }),
    },
    account: {
      encryptOAuthTokens: true,
      accountLinking: { enabled: false },
    },
    disabledPaths: [
      "/update-user",
      "/change-email",
      "/delete-user",
      "/delete-user/callback",
      "/link-social",
      "/unlink-account",
      "/get-access-token",
      "/refresh-token",
      "/account-info",
      "/list-accounts",
    ],
    plugins: [
      bearer({ requireSignature: true }),
      jwt({
        disableSettingJwtHeader: true,
        jwks: {
          keyPairConfig: { alg: "ES256" },
          rotationInterval: 60 * 60 * 24 * 30,
          gracePeriod: JWKS_GRACE_SECONDS,
        },
        jwt: {
          // One issuer for every host, so a mobile token stays valid.
          issuer: apiOrigin,
          audience: `${apiOrigin}/api/v1`,
          expirationTime: `${JWT_LIFETIME_SECONDS}s`,
          definePayload: ({ session }) => ({ sid: session.id }),
          getSubject: ({ user }) => {
            if (user.status !== "ACTIVE") throw new APIError("FORBIDDEN")
            return user.id
          },
        },
      }),
      openAPI({ disableDefaultReference: true }),
    ],
    socialProviders:
      env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET
        ? {
            google: {
              clientId: env.GOOGLE_CLIENT_ID,
              clientSecret: env.GOOGLE_CLIENT_SECRET,
              disableIdTokenSignIn: true,
              includeGrantedScopes: false,
              mapProfileToUser: (profile) => {
                if (profile.email_verified !== true)
                  throw new APIError("FORBIDDEN", {
                    message: "A verified Google email is required.",
                  })
                return {}
              },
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
        secure: baseURL.startsWith("https://"),
        sameSite: "lax",
        path: "/",
      },
    },
    databaseHooks: {
      session: {
        create: {
          before: async (session) => {
            const [user] = await db
              .select({ status: schema.users.status })
              .from(schema.users)
              .where(eq(schema.users.id, session.userId))
              .limit(1)
            if (user?.status !== "ACTIVE") throw new APIError("FORBIDDEN")
          },
        },
      },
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
            const safeUser = { ...user }
            delete safeUser.role
            delete safeUser.status
            return { data: safeUser }
          },
        },
      },
    },
  })
}
