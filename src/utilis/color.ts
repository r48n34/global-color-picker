export type RgbColor = {
  r: number
  g: number
  b: number
}

/**
 * Normalizes a 3-, 6-, or 8-digit hex color string into uppercase `#RRGGBB`.
 * Returns `null` for invalid or incomplete values.
 */
export function normalizeHex(input: string): string | null {
  if (typeof input !== "string") return null

  const trimmed = input.trim().replace(/^#/, "")
  if (/^[a-f\d]{3}$/i.test(trimmed)) {
    const [r, g, b] = trimmed
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase()
  }

  if (/^[a-f\d]{6}([a-f\d]{2})?$/i.test(trimmed)) {
    return `#${trimmed.slice(0, 6)}`.toUpperCase()
  }

  return null
}

/**
 * Parses a hex color string into RGB channel values (`0–255`), or `null` if invalid.
 */
export function parseHexRgb(hex: string): RgbColor | null {
  const normalized = normalizeHex(hex)
  if (!normalized) return null

  const raw = normalized.slice(1)
  const bigint = parseInt(raw, 16)
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255
  }
}

/**
 * Converts a hex color string to `rgb(r,g,b)` safely without returning `NaN`.
 */
export function hexToRgb(hex: string): string {
  const rgb = parseHexRgb(hex)
  if (!rgb) return "rgb(255,255,255)"
  return `rgb(${rgb.r},${rgb.g},${rgb.b})`
}

/**
 * Converts a hex color string to `hsl(h,s%,l%)` safely without throwing on invalid input.
 */
export function hexToHSL(hex: string): string {
  const rgb = parseHexRgb(hex)
  if (!rgb) return "hsl(0,0%,100%)"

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

  return `hsl(${Math.round(h * 360)},${Math.round(s * 100)}%,${Math.round(l * 100)}%)`
}

/**
 * Chooses a high-contrast dark or light foreground icon/text color for a hex background.
 */
export function getContrastTextColor(hex: string): string {
  const rgb = parseHexRgb(hex)
  if (!rgb) return "#ffffff"
  const luminance = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b
  return luminance > 175 ? "#111827" : "#ffffff"
}
