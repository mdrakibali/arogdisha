export function publicMediaPath(fileId: string | null | undefined) {
  return fileId ? `/api/v1/media/${fileId}` : null
}
