import { app } from "./app"
import type { Bindings } from "./types/env"

const worker: ExportedHandler<Bindings> = {
  fetch: app.fetch,
}

export default worker

