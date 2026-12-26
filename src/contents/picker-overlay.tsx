import { createTheme, MantineProvider } from "@mantine/core"
import glassStyles from "data-text:../styles/glass.css"
import mantineActionIcon from "data-text:@mantine/core/styles/ActionIcon.css"
import mantineBaseline from "data-text:@mantine/core/styles/baseline.css"
import mantineButton from "data-text:@mantine/core/styles/Button.css"
import mantineCard from "data-text:@mantine/core/styles/Card.css"
import mantineCloseButton from "data-text:@mantine/core/styles/CloseButton.css"
import mantineColorInput from "data-text:@mantine/core/styles/ColorInput.css"
import mantineColorPicker from "data-text:@mantine/core/styles/ColorPicker.css"
import mantineColorSwatch from "data-text:@mantine/core/styles/ColorSwatch.css"
import mantineVariables from "data-text:@mantine/core/styles/default-css-variables.css"
import mantineGlobal from "data-text:@mantine/core/styles/global.css"
import mantineGroup from "data-text:@mantine/core/styles/Group.css"
import mantineInput from "data-text:@mantine/core/styles/Input.css"
import mantineModal from "data-text:@mantine/core/styles/Modal.css"
import mantineModalBase from "data-text:@mantine/core/styles/ModalBase.css"
import mantineOverlay from "data-text:@mantine/core/styles/Overlay.css"
import mantinePaper from "data-text:@mantine/core/styles/Paper.css"
import mantinePopover from "data-text:@mantine/core/styles/Popover.css"
import mantineText from "data-text:@mantine/core/styles/Text.css"
import mantineTooltip from "data-text:@mantine/core/styles/Tooltip.css"
import mantineUnstyledButton from "data-text:@mantine/core/styles/UnstyledButton.css"
import mantineVisuallyHidden from "data-text:@mantine/core/styles/VisuallyHidden.css"
import type {
  PlasmoCSConfig,
  PlasmoGetShadowHostId,
  PlasmoGetStyle
} from "plasmo"
import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState
} from "react"

import { Main } from "~components/main"
import { PortalProvider } from "~components/PortalContext"

export const config: PlasmoCSConfig = {
  matches: ["http://*/*", "https://*/*"],
  run_at: "document_idle"
}

const SHADOW_HOST_ID = "global-color-picker-overlay"
const STYLE_ELEMENT_ID = "gcp-shadow-styles"

let combinedStylesCache: string | null = null
function getCombinedStyles(): string {
  if (combinedStylesCache === null) {
    combinedStylesCache = [
      mantineBaseline,
      mantineVariables,
      mantineGlobal,
      mantinePaper,
      mantineCard,
      mantineUnstyledButton,
      mantineActionIcon,
      mantineButton,
      mantineCloseButton,
      mantineInput,
      mantineColorSwatch,
      mantineColorPicker,
      mantineColorInput,
      mantineGroup,
      mantinePopover,
      mantineOverlay,
      mantineModalBase,
      mantineModal,
      mantineText,
      mantineTooltip,
      mantineVisuallyHidden,
      glassStyles
    ].join("\n")
  }
  return combinedStylesCache
}

export const getShadowHostId: PlasmoGetShadowHostId = () => SHADOW_HOST_ID

// Start with an empty style tag so tabs that never open the picker pay zero CSS parse cost
export const getStyle: PlasmoGetStyle = () => {
  const style = document.createElement("style")
  style.id = STYLE_ELEMENT_ID
  return style
}

const theme = createTheme({
  defaultRadius: "lg"
})

const PANEL_WIDTH = 452
const VIEWPORT_MARGIN = 18

function clampPosition(x: number, y: number) {
  const maxX = Math.max(
    VIEWPORT_MARGIN,
    window.innerWidth - PANEL_WIDTH - VIEWPORT_MARGIN
  )
  const maxY = Math.max(VIEWPORT_MARGIN, window.innerHeight - 240)
  return {
    x: Math.min(Math.max(VIEWPORT_MARGIN, x), maxX),
    y: Math.min(Math.max(VIEWPORT_MARGIN, y), maxY)
  }
}

function PickerOverlay() {
  const [opened, setOpened] = useState(false)
  const [isPicking, setIsPicking] = useState(false)
  const [position, setPosition] = useState<{ x: number; y: number }>(() => ({
    x: Math.max(
      VIEWPORT_MARGIN,
      window.innerWidth - PANEL_WIDTH - VIEWPORT_MARGIN
    ),
    y: VIEWPORT_MARGIN
  }))
  const [portalTarget, setPortalTarget] = useState<HTMLDivElement | null>(null)
  const [rootEl, setRootEl] = useState<HTMLDivElement | null>(null)

  const floatingWrapRef = useRef<HTMLDivElement | null>(null)
  const stylesInjectedRef = useRef(false)
  const dragCleanupRef = useRef<(() => void) | null>(null)
  const dragStateRef = useRef<{
    startX: number
    startY: number
    originX: number
    originY: number
    latestX: number
    latestY: number
    rafId: number | null
  } | null>(null)

  // Inject compiled Mantine subset + glass styles synchronously before first paint when opened
  useLayoutEffect(() => {
    if (!opened || stylesInjectedRef.current) return
    const rootNode = rootEl?.getRootNode()
    const shadowRoot =
      rootNode instanceof ShadowRoot
        ? rootNode
        : document.getElementById(SHADOW_HOST_ID)?.shadowRoot
    const styleEl = shadowRoot?.getElementById(STYLE_ELEMENT_ID)
    if (styleEl && !styleEl.textContent) {
      styleEl.textContent = getCombinedStyles()
      stylesInjectedRef.current = true
    }
  }, [opened, rootEl])

  const handleClose = useCallback(() => {
    dragCleanupRef.current?.()
    setOpened(false)
    setIsPicking(false)
  }, [])

  const handlePickStart = useCallback(() => setIsPicking(true), [])
  const handlePickEnd = useCallback(() => setIsPicking(false), [])

  useEffect(() => {
    return () => {
      dragCleanupRef.current?.()
    }
  }, [])

  useEffect(() => {
    const onMessage = (message: unknown) => {
      if (
        typeof message === "object" &&
        message !== null &&
        "type" in message &&
        (message as { type?: string }).type === "GCP_TOGGLE_OVERLAY"
      ) {
        setOpened((prev) => {
          if (!prev) {
            setPosition((pos) => clampPosition(pos.x, pos.y))
          }
          return !prev
        })
      }
    }

    chrome.runtime.onMessage.addListener(onMessage)
    return () => {
      chrome.runtime.onMessage.removeListener(onMessage)
    }
  }, [])

  useEffect(() => {
    if (!opened) return

    const onResize = () => {
      setPosition((pos) => clampPosition(pos.x, pos.y))
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || isPicking) return
      if (portalTarget && portalTarget.querySelector("[role='dialog']")) return
      handleClose()
    }

    window.addEventListener("resize", onResize)
    window.addEventListener("keydown", onKeyDown)
    return () => {
      window.removeEventListener("resize", onResize)
      window.removeEventListener("keydown", onKeyDown)
    }
  }, [opened, isPicking, portalTarget, handleClose])

  const handleDragStart = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return
      const target = event.target as HTMLElement | null
      if (target?.closest("button")) return

      const wrapEl = floatingWrapRef.current
      if (!wrapEl) return

      dragCleanupRef.current?.()
      wrapEl.classList.add("is-dragging")

      dragStateRef.current = {
        startX: event.clientX,
        startY: event.clientY,
        originX: position.x,
        originY: position.y,
        latestX: position.x,
        latestY: position.y,
        rafId: null
      }

      const applyTransform = () => {
        const drag = dragStateRef.current
        if (!drag) return
        drag.rafId = null
        wrapEl.style.transform = `translate3d(${drag.latestX}px, ${drag.latestY}px, 0)`
      }

      const onPointerMove = (moveEvent: PointerEvent) => {
        const drag = dragStateRef.current
        if (!drag) return
        const next = clampPosition(
          drag.originX + (moveEvent.clientX - drag.startX),
          drag.originY + (moveEvent.clientY - drag.startY)
        )
        drag.latestX = next.x
        drag.latestY = next.y
        if (drag.rafId === null) {
          drag.rafId = window.requestAnimationFrame(applyTransform)
        }
      }

      const finishDrag = () => {
        const drag = dragStateRef.current
        dragStateRef.current = null
        dragCleanupRef.current = null
        window.removeEventListener("pointermove", onPointerMove)
        window.removeEventListener("pointerup", finishDrag)
        wrapEl.classList.remove("is-dragging")
        if (drag) {
          if (drag.rafId !== null) {
            window.cancelAnimationFrame(drag.rafId)
          }
          setPosition({ x: drag.latestX, y: drag.latestY })
        }
      }

      dragCleanupRef.current = finishDrag
      window.addEventListener("pointermove", onPointerMove)
      window.addEventListener("pointerup", finishDrag)
    },
    [position.x, position.y]
  )

  if (!opened) {
    return null
  }

  return (
    <div
      ref={setRootEl}
      data-mantine-color-scheme="dark"
      data-picking={isPicking ? "true" : undefined}
      className="gcp-overlay-root">
      <MantineProvider
        defaultColorScheme="dark"
        forceColorScheme="dark"
        withCssVariables={false}
        getRootElement={() => rootEl ?? undefined}
        theme={theme}>
        <PortalProvider value={portalTarget ?? undefined}>
          <div
            ref={floatingWrapRef}
            className={`gcp-floating-wrap${isPicking ? " is-picking" : ""}`}
            style={{
              transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
              width: `${PANEL_WIDTH}px`
            }}>
            <Main
              onClose={handleClose}
              onPickStart={handlePickStart}
              onPickEnd={handlePickEnd}
              onDragStart={handleDragStart}
            />
          </div>
          <div ref={setPortalTarget} className="gcp-portal-root" />
        </PortalProvider>
      </MantineProvider>
    </div>
  )
}

export default PickerOverlay
