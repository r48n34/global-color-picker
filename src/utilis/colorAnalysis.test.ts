import assert from "node:assert/strict"
import { describe, it } from "node:test"

import {
  analyzeColor,
  getColorHarmonies,
  getContrastRatio,
  getContrastReport,
  getOppositeColor,
  getRelativeLuminance,
  getShades,
  getTints,
  getTones,
  hexToCmyk,
  hexToHsv,
  hexToOklch,
  hslToHex
} from "./colorAnalysis.ts"

describe("hslToHex", () => {
  it("converts primary colors and wraps hue cleanly", () => {
    assert.equal(hslToHex(0, 100, 50), "#FF0000")
    assert.equal(hslToHex(120, 100, 50), "#00FF00")
    assert.equal(hslToHex(240, 100, 50), "#0000FF")
    assert.equal(hslToHex(-120, 100, 50), "#0000FF")
    assert.equal(hslToHex(360, 100, 50), "#FF0000")
    assert.equal(hslToHex(0, 0, 100), "#FFFFFF")
    assert.equal(hslToHex(0, 0, 0), "#000000")
  })
})

describe("hexToHsv / hexToCmyk / hexToOklch", () => {
  it("converts reference colors accurately", () => {
    assert.equal(hexToHsv("#FFFFFF").css, "hsv(0,0%,100%)")
    assert.equal(hexToHsv("#000000").css, "hsv(0,0%,0%)")
    assert.equal(hexToHsv("#FF0000").css, "hsv(0,100%,100%)")

    assert.equal(hexToCmyk("#FFFFFF").css, "cmyk(0%,0%,0%,0%)")
    assert.equal(hexToCmyk("#000000").css, "cmyk(0%,0%,0%,100%)")
    assert.equal(hexToCmyk("#FF0000").css, "cmyk(0%,100%,100%,0%)")

    const whiteOklch = hexToOklch("#FFFFFF")
    const blackOklch = hexToOklch("#000000")
    assert.equal(whiteOklch.l, 100)
    assert.equal(whiteOklch.c, 0)
    assert.equal(blackOklch.l, 0)
    assert.equal(blackOklch.c, 0)
  })
})

describe("getOppositeColor & getColorHarmonies", () => {
  it("computes RGB inverse opposite colors", () => {
    assert.equal(getOppositeColor("#FFFFFF"), "#000000")
    assert.equal(getOppositeColor("#000000"), "#FFFFFF")
    assert.equal(getOppositeColor("#FF0000"), "#00FFFF")
  })

  it("generates all 5 harmony sets with expected counts and base hue", () => {
    const harmonies = getColorHarmonies("#FF0000")
    assert.equal(harmonies.complementary.length, 2)
    assert.equal(harmonies.complementary[0].hex, "#FF0000")
    assert.equal(harmonies.complementary[1].hex, "#00FFFF")
    assert.equal(harmonies.analogous.length, 3)
    assert.equal(harmonies.triadic.length, 3)
    assert.equal(harmonies.splitComplementary.length, 3)
    assert.equal(harmonies.tetradic.length, 4)
  })
})

describe("getTints / getShades / getTones", () => {
  it("creates monotonic 5-step lightness and darkness progressions", () => {
    const tints = getTints("#3366CC", 5)
    const shades = getShades("#3366CC", 5)
    const tones = getTones("#3366CC", 5)

    assert.equal(tints.length, 5)
    assert.equal(shades.length, 5)
    assert.equal(tones.length, 5)

    for (let i = 1; i < tints.length; i++) {
      assert.ok(
        getRelativeLuminance(tints[i]) > getRelativeLuminance(tints[i - 1])
      )
      assert.ok(
        getRelativeLuminance(shades[i]) < getRelativeLuminance(shades[i - 1])
      )
    }
  })
})

describe("WCAG contrast & analyzeColor", () => {
  it("computes exact 21:1 contrast for black and white", () => {
    assert.equal(Math.round(getContrastRatio("#FFFFFF", "#000000")), 21)
    assert.equal(getContrastRatio("#123456", "#123456"), 1)

    const whiteReport = getContrastReport("#FFFFFF")
    assert.equal(whiteReport.onBlack.aaaNormal, true)
    assert.equal(whiteReport.onWhite.aaLarge, false)
  })

  it("classifies color properties safely including invalid inputs", () => {
    const violet = analyzeColor("#A8A7FE")
    assert.equal(violet.temperature, "Cool")
    assert.equal(violet.brightness, "Light")
    assert.ok(violet.familyName.includes("Indigo"))

    const orange = analyzeColor("#FF6600")
    assert.equal(orange.temperature, "Warm")

    const fallback = analyzeColor("not-a-hex")
    assert.equal(fallback.familyName, "White")
  })
})
