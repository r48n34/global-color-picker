import { normalizeHex, parseHexRgb, type RgbColor } from "./color.ts"

export type HslColor = {
  h: number
  s: number
  l: number
}

export type HsvColor = {
  h: number
  s: number
  v: number
  css: string
}

export type CmykColor = {
  c: number
  m: number
  y: number
  k: number
  css: string
}

export type OklchColor = {
  l: number
  c: number
  h: number
  css: string
}

export type HarmonyKind =
  "complementary" | "analogous" | "triadic" | "splitComplementary" | "tetradic"

export type HarmonySwatch = {
  role: string
  hex: string
  hue: number
  isBase?: boolean
}

export type ColorHarmonies = Record<HarmonyKind, HarmonySwatch[]>

export type ContrastGrade = {
  ratio: number
  ratioLabel: string
  aaNormal: boolean
  aaaNormal: boolean
  aaLarge: boolean
  aaaLarge: boolean
}

export type ContrastReport = {
  onWhite: ContrastGrade
  onBlack: ContrastGrade
}

export type ColorAnalysis = {
  temperature: "Warm" | "Cool" | "Neutral"
  brightness: "Light" | "Midtone" | "Dark"
  saturationLabel: "Vibrant" | "Balanced" | "Muted" | "Neutral"
  familyName: string
  luminancePercent: number
}

function wrapHue(hue: number): number {
  return ((hue % 360) + 360) % 360
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max)
}

function rgbToHex({ r, g, b }: RgbColor): string {
  const toByte = (n: number) =>
    clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0")
  return `#${toByte(r)}${toByte(g)}${toByte(b)}`.toUpperCase()
}

export function rgbToHslValues(rgb: RgbColor): HslColor {
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2

  let h = 0
  let s = 0

  if (max !== min) {
    const d = max - min
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0)
        break
      case g:
        h = (b - r) / d + 2
        break
      case b:
        h = (r - g) / d + 4
        break
    }
    h /= 6
  }

  return {
    h: wrapHue(h * 360),
    s: s * 100,
    l: l * 100
  }
}

export function hslToHex(h: number, s: number, l: number): string {
  const hue = wrapHue(h) / 360
  const sat = clamp(s, 0, 100) / 100
  const light = clamp(l, 0, 100) / 100

  if (sat === 0) {
    const gray = light * 255
    return rgbToHex({ r: gray, g: gray, b: gray })
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let wrapped = t
    if (wrapped < 0) wrapped += 1
    if (wrapped > 1) wrapped -= 1
    if (wrapped < 1 / 6) return p + (q - p) * 6 * wrapped
    if (wrapped < 1 / 2) return q
    if (wrapped < 2 / 3) return p + (q - p) * (2 / 3 - wrapped) * 6
    return p
  }

  const q = light < 0.5 ? light * (1 + sat) : light + sat - light * sat
  const p = 2 * light - q

  return rgbToHex({
    r: hue2rgb(p, q, hue + 1 / 3) * 255,
    g: hue2rgb(p, q, hue) * 255,
    b: hue2rgb(p, q, hue - 1 / 3) * 255
  })
}

export function hexToHsv(hex: string): HsvColor {
  const rgb = parseHexRgb(hex) ?? { r: 255, g: 255, b: 255 }
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255

  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const d = max - min

  let h = 0
  if (d !== 0) {
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0)
        break
      case g:
        h = (b - r) / d + 2
        break
      case b:
        h = (r - g) / d + 4
        break
    }
    h *= 60
  }

  const s = max === 0 ? 0 : (d / max) * 100
  const v = max * 100

  const rh = Math.round(wrapHue(h)) % 360
  const rs = Math.round(s)
  const rv = Math.round(v)

  return {
    h: rh,
    s: rs,
    v: rv,
    css: `hsv(${rh},${rs}%,${rv}%)`
  }
}

export function hexToCmyk(hex: string): CmykColor {
  const rgb = parseHexRgb(hex) ?? { r: 255, g: 255, b: 255 }
  const r = rgb.r / 255
  const g = rgb.g / 255
  const b = rgb.b / 255

  const k = 1 - Math.max(r, g, b)
  if (k >= 1) {
    return { c: 0, m: 0, y: 0, k: 100, css: "cmyk(0%,0%,0%,100%)" }
  }

  const c = Math.round(((1 - r - k) / (1 - k)) * 100)
  const m = Math.round(((1 - g - k) / (1 - k)) * 100)
  const y = Math.round(((1 - b - k) / (1 - k)) * 100)
  const rk = Math.round(k * 100)

  return { c, m, y, k: rk, css: `cmyk(${c}%,${m}%,${y}%,${rk}%)` }
}

function srgbToLinear(channel: number): number {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)
}

export function hexToOklch(hex: string): OklchColor {
  const rgb = parseHexRgb(hex) ?? { r: 255, g: 255, b: 255 }
  const r = srgbToLinear(rgb.r)
  const g = srgbToLinear(rgb.g)
  const b = srgbToLinear(rgb.b)

  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b

  const lRoot = Math.cbrt(l)
  const mRoot = Math.cbrt(m)
  const sRoot = Math.cbrt(s)

  const okL = 0.2104542553 * lRoot + 0.793617785 * mRoot - 0.0040720468 * sRoot
  const okA = 1.9779984951 * lRoot - 2.428592205 * mRoot + 0.4505937099 * sRoot
  const okB = 0.0259040371 * lRoot + 0.7827717662 * mRoot - 0.808675766 * sRoot

  const chroma = Math.sqrt(okA * okA + okB * okB)
  const hue =
    chroma < 0.0002 ? 0 : wrapHue((Math.atan2(okB, okA) * 180) / Math.PI)

  const roundedL = Number((okL * 100).toFixed(1))
  const roundedC = Number(chroma.toFixed(3))
  const roundedH = Math.round(hue) % 360

  return {
    l: roundedL,
    c: roundedC,
    h: roundedH,
    css: `oklch(${roundedL}% ${roundedC} ${roundedH})`
  }
}

/**
 * Returns the RGB inverse (opposite) color: `#FFFFFF - color`.
 */
export function getOppositeColor(hex: string): string {
  const rgb = parseHexRgb(hex) ?? { r: 255, g: 255, b: 255 }
  return rgbToHex({
    r: 255 - rgb.r,
    g: 255 - rgb.g,
    b: 255 - rgb.b
  })
}

export function getColorHarmonies(hex: string): ColorHarmonies {
  const baseHex = normalizeHex(hex) ?? "#FFFFFF"
  const rgb = parseHexRgb(baseHex) ?? { r: 255, g: 255, b: 255 }
  const { h, s, l } = rgbToHslValues(rgb)

  const atOffset = (
    role: string,
    offset: number,
    isBase = false
  ): HarmonySwatch => {
    const hue = wrapHue(h + offset)
    return {
      role,
      hex: isBase ? baseHex : hslToHex(hue, s, l),
      hue: Math.round(hue) % 360,
      ...(isBase ? { isBase: true } : {})
    }
  }

  return {
    complementary: [atOffset("Base", 0, true), atOffset("Complement", 180)],
    analogous: [
      atOffset("Analogous -30°", -30),
      atOffset("Base", 0, true),
      atOffset("Analogous +30°", 30)
    ],
    triadic: [
      atOffset("Base", 0, true),
      atOffset("Triad +120°", 120),
      atOffset("Triad +240°", 240)
    ],
    splitComplementary: [
      atOffset("Base", 0, true),
      atOffset("Split +150°", 150),
      atOffset("Split +210°", 210)
    ],
    tetradic: [
      atOffset("Base", 0, true),
      atOffset("Square +90°", 90),
      atOffset("Opposite +180°", 180),
      atOffset("Square +270°", 270)
    ]
  }
}

function mixRgb(a: RgbColor, b: RgbColor, amount: number): string {
  const t = clamp(amount, 0, 1)
  return rgbToHex({
    r: a.r + (b.r - a.r) * t,
    g: a.g + (b.g - a.g) * t,
    b: a.b + (b.b - a.b) * t
  })
}

export function getTints(hex: string, steps = 5): string[] {
  const rgb = parseHexRgb(hex) ?? { r: 255, g: 255, b: 255 }
  const white: RgbColor = { r: 255, g: 255, b: 255 }
  return Array.from({ length: steps }, (_, i) =>
    mixRgb(rgb, white, (i + 1) / (steps + 1))
  )
}

export function getShades(hex: string, steps = 5): string[] {
  const rgb = parseHexRgb(hex) ?? { r: 255, g: 255, b: 255 }
  const black: RgbColor = { r: 0, g: 0, b: 0 }
  return Array.from({ length: steps }, (_, i) =>
    mixRgb(rgb, black, (i + 1) / (steps + 1))
  )
}

export function getTones(hex: string, steps = 5): string[] {
  const rgb = parseHexRgb(hex) ?? { r: 255, g: 255, b: 255 }
  const grayLevel = Math.round(0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b)
  const gray: RgbColor = { r: grayLevel, g: grayLevel, b: grayLevel }
  return Array.from({ length: steps }, (_, i) =>
    mixRgb(rgb, gray, (i + 1) / (steps + 1))
  )
}

export function getRelativeLuminance(hex: string): number {
  const rgb = parseHexRgb(hex) ?? { r: 255, g: 255, b: 255 }
  return (
    0.2126 * srgbToLinear(rgb.r) +
    0.7152 * srgbToLinear(rgb.g) +
    0.0722 * srgbToLinear(rgb.b)
  )
}

export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = getRelativeLuminance(hexA)
  const l2 = getRelativeLuminance(hexB)
  const lighter = Math.max(l1, l2)
  const darker = Math.min(l1, l2)
  return (lighter + 0.05) / (darker + 0.05)
}

function buildGrade(ratio: number): ContrastGrade {
  return {
    ratio,
    ratioLabel: `${ratio.toFixed(2)}:1`,
    aaNormal: ratio >= 4.5,
    aaaNormal: ratio >= 7,
    aaLarge: ratio >= 3,
    aaaLarge: ratio >= 4.5
  }
}

export function getContrastReport(hex: string): ContrastReport {
  return {
    onWhite: buildGrade(getContrastRatio(hex, "#FFFFFF")),
    onBlack: buildGrade(getContrastRatio(hex, "#000000"))
  }
}

function getHueFamilyName(h: number): string {
  if (h < 15 || h >= 345) return "Red"
  if (h < 40) return "Orange"
  if (h < 65) return "Yellow"
  if (h < 85) return "Lime"
  if (h < 155) return "Green"
  if (h < 178) return "Teal"
  if (h < 205) return "Cyan"
  if (h < 235) return "Blue"
  if (h < 262) return "Indigo"
  if (h < 292) return "Violet"
  if (h < 322) return "Magenta"
  return "Pink"
}

export function analyzeColor(hex: string): ColorAnalysis {
  const normalized = normalizeHex(hex) ?? "#FFFFFF"
  const rgb = parseHexRgb(normalized) ?? { r: 255, g: 255, b: 255 }
  const { h, s, l } = rgbToHslValues(rgb)
  const lum = getRelativeLuminance(normalized)
  const luminancePercent = Math.round(lum * 100)

  const brightness: ColorAnalysis["brightness"] =
    l >= 68 ? "Light" : l <= 32 ? "Dark" : "Midtone"

  let saturationLabel: ColorAnalysis["saturationLabel"]
  if (s < 8 || l <= 4 || l >= 98) {
    saturationLabel = "Neutral"
  } else if (s >= 65) {
    saturationLabel = "Vibrant"
  } else if (s >= 30) {
    saturationLabel = "Balanced"
  } else {
    saturationLabel = "Muted"
  }

  let temperature: ColorAnalysis["temperature"]
  if (saturationLabel === "Neutral") {
    temperature = "Neutral"
  } else if (h >= 305 || h < 85) {
    temperature = "Warm"
  } else if (h >= 120 && h < 285) {
    temperature = "Cool"
  } else {
    temperature = "Neutral"
  }

  let familyName: string
  if (l >= 96 && s < 15) {
    familyName = "White"
  } else if (l <= 6 && s < 20) {
    familyName = "Black"
  } else if (s < 10) {
    familyName =
      brightness === "Light"
        ? "Light Gray"
        : brightness === "Dark"
          ? "Dark Gray"
          : "Gray"
  } else {
    const tonePrefix =
      l >= 74 ? "Soft " : l <= 28 ? "Deep " : s < 35 ? "Muted " : ""
    familyName = `${tonePrefix}${getHueFamilyName(h)}`
  }

  return {
    temperature,
    brightness,
    saturationLabel,
    familyName,
    luminancePercent
  }
}
