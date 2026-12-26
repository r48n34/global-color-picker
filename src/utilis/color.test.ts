import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  getContrastTextColor,
  hexToHSL,
  hexToRgb,
  normalizeHex,
  parseHexRgb
} from "./color.ts"

describe("normalizeHex", () => {
  it("normalizes 6-digit hex strings with or without #", () => {
    assert.equal(normalizeHex("#ff00aa"), "#FF00AA")
    assert.equal(normalizeHex("0f88cc"), "#0F88CC")
    assert.equal(normalizeHex("  #abcdef  "), "#ABCDEF")
  })

  it("expands 3-digit shorthand hex strings", () => {
    assert.equal(normalizeHex("#fff"), "#FFFFFF")
    assert.equal(normalizeHex("0aF"), "#00AAFF")
  })

  it("strips alpha channel from 8-digit hex strings", () => {
    assert.equal(normalizeHex("#11223380"), "#112233")
  })

  it("returns null for invalid or incomplete values", () => {
    assert.equal(normalizeHex(""), null)
    assert.equal(normalizeHex("#"), null)
    assert.equal(normalizeHex("#12"), null)
    assert.equal(normalizeHex("#12345"), null)
    assert.equal(normalizeHex("#zzzzzz"), null)
  })
})

describe("parseHexRgb & hexToRgb", () => {
  it("parses primary colors accurately", () => {
    assert.deepEqual(parseHexRgb("#FF0000"), { r: 255, g: 0, b: 0 })
    assert.deepEqual(parseHexRgb("#00ff00"), { r: 0, g: 255, b: 0 })
    assert.deepEqual(parseHexRgb("#00f"), { r: 0, g: 0, b: 255 })
    assert.equal(hexToRgb("#000000"), "rgb(0,0,0)")
    assert.equal(hexToRgb("#fff"), "rgb(255,255,255)")
  })

  it("handles invalid input safely without NaN", () => {
    assert.equal(parseHexRgb("#xyz"), null)
    assert.equal(hexToRgb("invalid"), "rgb(255,255,255)")
  })
})

describe("hexToHSL", () => {
  it("converts known hex values to HSL", () => {
    assert.equal(hexToHSL("#FFFFFF"), "hsl(0,0%,100%)")
    assert.equal(hexToHSL("#000000"), "hsl(0,0%,0%)")
    assert.equal(hexToHSL("#808080"), "hsl(0,0%,50%)")
    assert.equal(hexToHSL("#FF0000"), "hsl(0,100%,50%)")
    assert.equal(hexToHSL("#00FF00"), "hsl(120,100%,50%)")
    assert.equal(hexToHSL("#0000FF"), "hsl(240,100%,50%)")
    assert.equal(hexToHSL("#f00"), "hsl(0,100%,50%)")
  })

  it("does not throw on invalid or partial hex input", () => {
    assert.equal(hexToHSL(""), "hsl(0,0%,100%)")
    assert.equal(hexToHSL("#12"), "hsl(0,0%,100%)")
    assert.equal(hexToHSL("#not-a-color"), "hsl(0,0%,100%)")
  })
})

describe("getContrastTextColor", () => {
  it("returns dark icon color for light backgrounds", () => {
    assert.equal(getContrastTextColor("#FFFFFF"), "#111827")
    assert.equal(getContrastTextColor("#fff"), "#111827")
    assert.equal(getContrastTextColor("#FFFF00"), "#111827")
  })

  it("returns white icon color for dark or invalid backgrounds", () => {
    assert.equal(getContrastTextColor("#000000"), "#ffffff")
    assert.equal(getContrastTextColor("#1e293b"), "#ffffff")
    assert.equal(getContrastTextColor("invalid"), "#ffffff")
  })
})
