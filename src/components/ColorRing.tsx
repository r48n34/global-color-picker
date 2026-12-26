import { Box, Tooltip, UnstyledButton } from "@mantine/core"

import { getContrastTextColor } from "~utilis/color"
import type { HarmonySwatch } from "~utilis/colorAnalysis"
import { usePortalTarget } from "./PortalContext"

const RING_SIZE = 176
const CENTER = RING_SIZE / 2
const MARKER_RADIUS = 72

type ColorRingProps = {
  activeColor: string
  swatches: HarmonySwatch[]
  onSelect: (hex: string) => void
}

function getMarkerCoords(hue: number) {
  const rad = ((hue - 90) * Math.PI) / 180
  return {
    x: CENTER + MARKER_RADIUS * Math.cos(rad),
    y: CENTER + MARKER_RADIUS * Math.sin(rad)
  }
}

function ColorRing({ activeColor, swatches, onSelect }: ColorRingProps) {
  const portalTarget = usePortalTarget()

  const points = swatches.map((swatch) => ({
    ...swatch,
    ...getMarkerCoords(swatch.hue)
  }))

  const lineSegments =
    points.length === 2
      ? [[points[0], points[1]]]
      : points.length > 2
        ? [...points]
            .sort((a, b) => a.hue - b.hue)
            .map((point, index, arr) => [point, arr[(index + 1) % arr.length]])
        : []

  return (
    <Box
      className="gcp-ring-wrap"
      style={{ width: RING_SIZE, height: RING_SIZE }}>
      <Box className="gcp-ring-wheel" aria-hidden="true" />

      <svg
        className="gcp-ring-lines"
        width={RING_SIZE}
        height={RING_SIZE}
        viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
        aria-hidden="true">
        {lineSegments.map(([start, end], index) => (
          <line
            key={`${start.role}-${end.role}-${index}`}
            x1={start.x}
            y1={start.y}
            x2={end.x}
            y2={end.y}
          />
        ))}
      </svg>

      <Box className="gcp-ring-center">
        <Box
          className="gcp-ring-preview"
          style={{
            backgroundColor: activeColor,
            color: getContrastTextColor(activeColor)
          }}>
          <span>{activeColor}</span>
        </Box>
      </Box>

      {points.map((point, index) => (
        <Tooltip
          key={`${point.role}-${point.hex}-${index}`}
          label={`${point.role} · ${point.hex}`}
          withArrow
          openDelay={100}
          zIndex={2147483647}
          portalProps={portalTarget ? { target: portalTarget } : undefined}>
          <UnstyledButton
            className={`gcp-ring-marker${point.isBase ? " is-base" : ""}`}
            aria-label={`${point.role} ${point.hex}, click to copy`}
            style={{
              left: `${point.x}px`,
              top: `${point.y}px`,
              backgroundColor: point.hex
            }}
            onClick={() => onSelect(point.hex)}
          />
        </Tooltip>
      ))}
    </Box>
  )
}

export default ColorRing
