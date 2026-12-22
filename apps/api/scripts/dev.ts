import { spawn } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { parse } from "dotenv"

const HYPERDRIVE_LOCAL_VAR =
  "CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_HYPERDRIVE"

const devVarsPath = resolve(process.cwd(), ".dev.vars")

if (!process.env[HYPERDRIVE_LOCAL_VAR] && existsSync(devVarsPath)) {
  const parsed = parse(readFileSync(devVarsPath, "utf8"))
  const value = parsed[HYPERDRIVE_LOCAL_VAR]?.trim()
  if (value) {
    process.env[HYPERDRIVE_LOCAL_VAR] = value
  }
}

const child = spawn(
  "wrangler",
  ["dev", "--port", "8787", "--ip", "127.0.0.1", ...process.argv.slice(2)],
  {
    stdio: "inherit",
    env: process.env,
    shell: process.platform === "win32",
  },
)

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    child.kill(signal)
  })
}

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal)
    return
  }
  process.exit(code ?? 0)
})

