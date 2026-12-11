import { describe, expect, it } from "vitest"
import { toLine } from "../packages/utils"

describe("toLine", () => {
  it.each([
    ["ArrowDown", "arrow-down"],
    ["circleClose", "circle-close"],
    ["XMLParser", "xml-parser"],
    ["already-kebab", "already-kebab"],
    ["", ""]
  ])("%s → %s", (input, expected) => {
    expect(toLine(input)).toBe(expected)
  })
})
