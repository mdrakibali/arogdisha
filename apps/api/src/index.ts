import { app } from "./app"
import { createDatabaseConnection } from "./db"
import { publishWaiting } from "./modules/contributions/auto-publish.service"
import type { Bindings } from "./types/env"
import { logger } from "./utils/logger"

const worker: ExportedHandler<Bindings> = {
  fetch: app.fetch,
  async scheduled(_event, env) {
    const connection = await createDatabaseConnection(env)
    try {
      logger.info(
        "Waiting records published",
        await publishWaiting(connection.db),
      )
    } finally {
      await connection.close()
    }
  },
}

export default worker
