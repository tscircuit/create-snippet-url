import { gunzipSync, strFromU8 } from "fflate"
import { base64ToBytes } from "./bytesToBase64"

export function getUncompressedSnippetString(
  base64CompressedSnippetString: string,
) {
  const trimmed = base64CompressedSnippetString.trim()
  let rawPayload = trimmed

  const hashDataIndex = trimmed.indexOf("#data:")
  if (hashDataIndex >= 0) {
    const commaIndex = trimmed.indexOf(",", hashDataIndex)
    if (commaIndex >= 0) {
      const rawHashPayload = trimmed.slice(commaIndex + 1).split("#")[0] ?? ""
      rawPayload = rawHashPayload.includes("%")
        ? decodeURIComponent(rawHashPayload)
        : rawHashPayload
    }
  } else if (
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("?")
  ) {
    const parsedUrl = new URL(trimmed, "https://tscircuit.com")
    const queryCode = parsedUrl.searchParams.get("code")
    if (queryCode) {
      rawPayload = queryCode
    }
  } else {
    const lastCommaIndex = trimmed.lastIndexOf(",")
    const candidate =
      lastCommaIndex >= 0 ? trimmed.slice(lastCommaIndex + 1) : trimmed
    rawPayload = candidate.includes("%")
      ? decodeURIComponent(candidate)
      : candidate
  }

  const normalized = rawPayload.replace(/-/g, "+").replace(/_/g, "/")
  const remainder = normalized.length % 4
  const padded =
    remainder === 0 ? normalized : `${normalized}${"=".repeat(4 - remainder)}`
  const gzippedBytes = base64ToBytes(padded)
  const decodedBytes = gunzipSync(gzippedBytes)
  return strFromU8(decodedBytes)
}
