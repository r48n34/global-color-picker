import type React from "react"
import { useCallback, useEffect, useRef, useState } from "react"

export type FloatingPosition = {
  x: number
  y: number
}

const VIEWPORT_MARGIN = 18

export function clampFloatingPosition(
  x: number,
  y: number,
  panelWidth: number,
  minVisibleHeight = 200
): FloatingPosition {
  const maxX = Math.max(
    VIEWPORT_MARGIN,
    window.innerWidth - panelWidth - VIEWPORT_MARGIN
  )
  const maxY = Math.max(
    VIEWPORT_MARGIN,
    window.innerHeight - minVisibleHeight - VIEWPORT_MARGIN
  )
  return {
    x: Math.min(Math.max(VIEWPORT_MARGIN, x), maxX),
    y: Math.min(Math.max(VIEWPORT_MARGIN, y), maxY)
  }
}

type UseFloatingDragOptions = {
  panelWidth: number
  minVisibleHeight?: number
  getInitialPosition: () => FloatingPosition
}

export function useFloatingDrag({
  panelWidth,
  minVisibleHeight = 200,
  getInitialPosition
}: UseFloatingDragOptions) {
  const [position, setPosition] = useState<FloatingPosition>(() => {
    const initial = getInitialPosition()
    return clampFloatingPosition(
      initial.x,
      initial.y,
      panelWidth,
      minVisibleHeight
    )
  })

  const elementRef = useRef<HTMLDivElement | null>(null)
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

  useEffect(() => {
    const onResize = () => {
      setPosition((pos) =>
        clampFloatingPosition(pos.x, pos.y, panelWidth, minVisibleHeight)
      )
    }

    window.addEventListener("resize", onResize)
    return () => {
      window.removeEventListener("resize", onResize)
      dragCleanupRef.current?.()
    }
  }, [panelWidth, minVisibleHeight])

  const handleDragStart = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (event.button !== 0) return
      const target = event.target as HTMLElement | null
      if (target?.closest("button")) return

      const el = elementRef.current
      if (!el) return

      dragCleanupRef.current?.()
      el.classList.add("is-dragging")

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
        el.style.transform = `translate3d(${drag.latestX}px, ${drag.latestY}px, 0)`
      }

      const onPointerMove = (moveEvent: PointerEvent) => {
        const drag = dragStateRef.current
        if (!drag) return
        const next = clampFloatingPosition(
          drag.originX + (moveEvent.clientX - drag.startX),
          drag.originY + (moveEvent.clientY - drag.startY),
          panelWidth,
          minVisibleHeight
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
        el.classList.remove("is-dragging")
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
    [position.x, position.y, panelWidth, minVisibleHeight]
  )

  return {
    elementRef,
    position,
    handleDragStart
  }
}
