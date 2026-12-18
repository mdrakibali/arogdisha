export const logger = {
  info(message: string, context?: Record<string, unknown>): void {
    console.info(JSON.stringify({ level: "INFO", message, ...context }))
  },
  warn(message: string, context?: Record<string, unknown>): void {
    console.warn(JSON.stringify({ level: "WARN", message, ...context }))
  },
  error(message: string, context?: Record<string, unknown>): void {
    console.error(JSON.stringify({ level: "ERROR", message, ...context }))
  },
}

