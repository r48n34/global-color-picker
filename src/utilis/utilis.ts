import { toast } from "react-hot-toast"

import {
  getContrastTextColor,
  hexToHSL,
  hexToRgb,
  normalizeHex,
  parseHexRgb
} from "./color"

type EyeDropperResult = {
  sRGBHex: string
}

type EyeDropperInstance = {
  open: (options?: { signal?: AbortSignal }) => Promise<EyeDropperResult>
}

type WindowWithEyeDropper = Window & {
  EyeDropper?: new () => EyeDropperInstance
}

async function openEyesDrop(): Promise<string> {
  const EyeDropperCtor = (window as WindowWithEyeDropper).EyeDropper
  if (!EyeDropperCtor) {
    throw new Error("EyeDropper is not supported in this browser.")
  }

  const eyeDropper = new EyeDropperCtor()

  try {
    const result = await eyeDropper.open()
    const colorHexValue = normalizeHex(result.sRGBHex) ?? result.sRGBHex
    await toCopyBoard(colorHexValue)
    return colorHexValue
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Error("Canceled")
    }
    throw error
  }
}

function legacyCopyToClipboard(text: string): boolean {
  const textarea = document.createElement("textarea")
  textarea.value = text
  textarea.setAttribute("readonly", "")
  textarea.style.position = "fixed"
  textarea.style.top = "-9999px"
  textarea.style.left = "-9999px"
  textarea.style.opacity = "0"
  document.body.appendChild(textarea)

  try {
    textarea.select()
    textarea.setSelectionRange(0, textarea.value.length)
    return document.execCommand("copy")
  } catch {
    return false
  } finally {
    document.body.removeChild(textarea)
  }
}

async function toCopyBoard(str: string): Promise<boolean> {
  let copied = false

  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(str)
      copied = true
    } catch {
      copied = legacyCopyToClipboard(str)
    }
  } else {
    copied = legacyCopyToClipboard(str)
  }

  if (copied) {
    toast.success("Color copied to clipboard!")
  } else {
    toast.error("Failed to copy color")
  }

  return copied
}

function timer(delay: number = 1000): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, delay)
  })
}

function hidePOPUp() {
  if (typeof document === "undefined") return
  const root = document.getElementById("__plasmo")
  document.body.style.height = "0px"
  document.body.style.width = "0px"
  if (root) {
    root.style.height = "0px"
    root.style.width = "0px"
  }
}

function showPOPUp() {
  if (typeof document === "undefined") return
  const root = document.getElementById("__plasmo")
  document.body.style.height = "auto"
  document.body.style.width = "470px"
  if (root) {
    root.style.height = "auto"
    root.style.width = "470px"
  }
}

export {
  getContrastTextColor,
  hexToHSL,
  hexToRgb,
  hidePOPUp,
  normalizeHex,
  openEyesDrop,
  parseHexRgb,
  showPOPUp,
  timer,
  toCopyBoard
}
