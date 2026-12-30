/** Only a plain https address may reach a browser as someone's photo. */
export function safeProfileImage(
  value: string | null | undefined,
): string | null {
  if (!value) return null
  const url = URL.parse(value)
  return url?.protocol === "https:" && !url.username && !url.password
    ? url.href
    : null
}
