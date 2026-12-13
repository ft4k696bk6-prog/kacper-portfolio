// Three's FileLoader coalesces equal URLs. A per-instance request allows a
// departing chapter to abort without killing the next chapter's copy.
export async function binary(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal })
  if (!response.ok) throw new Error(`Asset ${url} · HTTP ${response.status}`)
  const bytes = await response.arrayBuffer()
  if (signal.aborted) throw signal.reason
  return bytes
}
