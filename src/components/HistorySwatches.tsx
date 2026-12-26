import {
  Box,
  ColorSwatch,
  Modal,
  Text,
  Tooltip,
  UnstyledButton
} from "@mantine/core"
import IconCheck from "@tabler/icons-react/icons/IconCheck"
import IconDots from "@tabler/icons-react/icons/IconDots"
import { useEffect, useMemo, useState } from "react"

import { getContrastTextColor } from "~utilis/color"
import { usePortalTarget } from "./PortalContext"

const MAX_PER_ROW = 12

type HistorySwatchesProps = {
  colors: string[]
  activeColor: string
  onSelect: (color: string) => void
}

function HistorySwatches({
  colors,
  activeColor,
  onSelect
}: HistorySwatchesProps) {
  const [modalOpened, setModalOpened] = useState(false)
  const portalTarget = usePortalTarget()

  const { orderedColors, hasOverflow, visibleColors, remainingColors } =
    useMemo(() => {
      const ordered = [...colors].reverse()
      const overflow = ordered.length > MAX_PER_ROW
      return {
        orderedColors: ordered,
        hasOverflow: overflow,
        visibleColors: overflow ? ordered.slice(0, MAX_PER_ROW - 1) : ordered,
        remainingColors: overflow ? ordered.slice(MAX_PER_ROW - 1) : []
      }
    }, [colors])

  useEffect(() => {
    if (modalOpened && remainingColors.length === 0) {
      setModalOpened(false)
    }
  }, [modalOpened, remainingColors.length])

  if (orderedColors.length === 0) {
    return null
  }

  const renderSwatch = (color: string, key: string) => {
    const isActive = color.toLowerCase() === activeColor.toLowerCase()

    return (
      <Tooltip
        key={key}
        label={color}
        withArrow
        openDelay={180}
        zIndex={2147483647}
        portalProps={portalTarget ? { target: portalTarget } : undefined}>
        <UnstyledButton
          className={`gcp-swatch-btn${isActive ? " is-active" : ""}`}
          aria-label={`Select color ${color}`}
          aria-pressed={isActive}
          onClick={() => {
            onSelect(color)
            setModalOpened(false)
          }}>
          <ColorSwatch
            color={color}
            size="100%"
            radius="8px"
            withShadow={false}
            className="gcp-swatch-inner">
            {isActive && (
              <IconCheck
                size={13}
                stroke={2.8}
                color={getContrastTextColor(color)}
                className="gcp-swatch-check"
                aria-hidden="true"
              />
            )}
          </ColorSwatch>
        </UnstyledButton>
      </Tooltip>
    )
  }

  return (
    <>
      <Box className="gcp-swatch-row">
        {visibleColors.map((color, index) =>
          renderSwatch(color, `row-${color}-${index}`)
        )}

        {hasOverflow && (
          <Tooltip
            label={`View ${remainingColors.length} more`}
            withArrow
            openDelay={120}
            zIndex={2147483647}
            portalProps={portalTarget ? { target: portalTarget } : undefined}>
            <UnstyledButton
              className="gcp-swatch-btn gcp-more-btn"
              aria-label={`Show ${remainingColors.length} remaining history colors`}
              onClick={() => setModalOpened(true)}>
              <IconDots size={15} stroke={2} aria-hidden="true" />
            </UnstyledButton>
          </Tooltip>
        )}
      </Box>

      {hasOverflow && modalOpened && (
        <Modal
          opened={modalOpened}
          onClose={() => setModalOpened(false)}
          centered
          lockScroll={false}
          size="sm"
          radius="lg"
          zIndex={2147483647}
          padding="md"
          portalProps={portalTarget ? { target: portalTarget } : undefined}
          title={
            <Text fz={14} fw={600} c="#f0f4fc">
              More history colors ({remainingColors.length})
            </Text>
          }
          overlayProps={{
            backgroundOpacity: 0.48,
            blur: 6
          }}
          classNames={{
            content: "gcp-glass-modal",
            header: "gcp-glass-modal-header",
            body: "gcp-glass-modal-body",
            close: "gcp-glass-modal-close"
          }}>
          <Box className="gcp-modal-swatch-grid">
            {remainingColors.map((color, index) =>
              renderSwatch(color, `modal-${color}-${index}`)
            )}
          </Box>
        </Modal>
      )}
    </>
  )
}

export default HistorySwatches
