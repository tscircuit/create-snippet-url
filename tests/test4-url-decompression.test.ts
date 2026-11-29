import { expect, test } from "bun:test"
import {
  createBrowserPreviewUrl,
  createPngUrl,
  createSnippetUrl,
  createSvgUrl,
  getUncompressedSnippetString,
} from "../lib"

test("getUncompressedSnippetString round-trips SVG, PNG, browser preview, and percent-encoded snippet URLs", () => {
  const code = `export default () => (\n  <board width="12mm" height="8mm">\n    <resistor name="R1" resistance="4.7k" footprint="0402" />\n  </board>\n)`

  expect(getUncompressedSnippetString(createSvgUrl(code, "pcb"))).toBe(code)
  expect(getUncompressedSnippetString(createPngUrl(code, "schematic"))).toBe(
    code,
  )
  expect(
    getUncompressedSnippetString(createBrowserPreviewUrl(code, "pcb")),
  ).toBe(code)

  const percentEncodedSnippetUrl = createSnippetUrl(code)
    .replace(/\+/g, "%2B")
    .replace(/\//g, "%2F")
    .replace(/=/g, "%3D")
  expect(getUncompressedSnippetString(percentEncodedSnippetUrl)).toBe(code)
})
