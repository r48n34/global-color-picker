import {
  Box,
  Card,
  ColorInput,
  Group,
  Text,
  Tooltip,
  UnstyledButton
} from "@mantine/core"
import IconListDetails from "@tabler/icons-react/icons/IconListDetails"
import IconPalette from "@tabler/icons-react/icons/IconPalette"
import IconX from "@tabler/icons-react/icons/IconX"
import React, { useCallback, useEffect, useRef, useState } from "react"
import toast, { Toaster } from "react-hot-toast"

import { useStorage } from "@plasmohq/storage/hook"
import { normalizeHex } from "~utilis/color"
import ColorDetails from "./ColorDetails"
import ColorDetailsModal from "./ColorDetailsModal"
import ColorDropper from "./ColorDropper"
import CopyColor from "./CopyColorComp"
import HistorySwatches from "./HistorySwatches"
import { usePortalTarget } from "./PortalContext"
import RemoveColoHistComp from "./RemoveColoHistComp"
import SaveCurrentColor from "./SaveCurrentColor"

// Cache last active color in module memory so reopening the overlay is instant (no #FFFFFF flash)
let cachedColorCode = "#FFFFFF"

type MainProps = {
  onClose?: () => void
  onPickStart?: () => void
  onPickEnd?: () => void
  onDragStart?: (event: React.PointerEvent<HTMLElement>) => void
}

export function Main({
  onClose,
  onPickStart,
  onPickEnd,
  onDragStart
}: MainProps) {
  const portalTarget = usePortalTarget()
  const shellRef = useRef<HTMLDivElement | null>(null)

  const [initLoaded, setInitLoaded] = useState<boolean>(false)
  const [colorArrStore, setColorArrStore, { isLoading }] = useStorage<string[]>(
    "colorArrStore",
    (storedVal) => (Array.isArray(storedVal) ? storedVal : [])
  )
  const safeHistory = Array.isArray(colorArrStore) ? colorArrStore : []

  const [colorCode, setColorCode] = useState<string>(cachedColorCode)
  const [inputValue, setInputValue] = useState<string>(cachedColorCode)
  const [detailsOpened, setDetailsOpened] = useState<boolean>(false)

  const applyColor = useCallback((nextColor: string) => {
    const normalized = normalizeHex(nextColor) ?? nextColor
    cachedColorCode = normalized
    setColorCode(normalized)
    setInputValue(normalized)
  }, [])

  useEffect(() => {
    if (initLoaded || isLoading) return

    if (safeHistory.length >= 1) {
      const latest = safeHistory[safeHistory.length - 1]
      const normalized = normalizeHex(latest)
      if (normalized) {
        cachedColorCode = normalized
        setColorCode(normalized)
        setInputValue(normalized)
      }
    }
    setInitLoaded(true)
  }, [initLoaded, isLoading, safeHistory])

  const appendColorToHistory = useCallback(
    (nextColor: string) => {
      const normalized = normalizeHex(nextColor) ?? nextColor
      setColorArrStore((prev) => [
        ...(Array.isArray(prev) ? prev : []),
        normalized
      ])
    },
    [setColorArrStore]
  )

  const pushCurrentColor = useCallback(() => {
    appendColorToHistory(colorCode)
    toast.success("Saved to storage")
  }, [appendColorToHistory, colorCode])

  const clearHistory = useCallback(() => {
    setColorArrStore([])
  }, [setColorArrStore])

  const getAnchorRect = useCallback(
    () => shellRef.current?.getBoundingClientRect() ?? null,
    []
  )

  if (typeof window === "undefined") {
    return null
  }

  return (
    <Box
      ref={shellRef}
      className="gcp-shell"
      style={{ "--gcp-accent": colorCode } as React.CSSProperties}>
      <div className="gcp-ambient" aria-hidden="true">
        <div className="gcp-orb gcp-orb-primary" />
        <div className="gcp-orb gcp-orb-secondary" />
        <div className="gcp-orb gcp-orb-tertiary" />
      </div>

      <Toaster
        containerStyle={{
          position: "fixed",
          top: 16,
          left: 0,
          right: 0,
          zIndex: 2147483647,
          pointerEvents: "none"
        }}
        toastOptions={{
          style: {
            borderRadius: "999px",
            background: "rgba(20, 26, 41, 0.78)",
            color: "#f4f7fc",
            border: "1px solid rgba(255, 255, 255, 0.24)",
            backdropFilter: "blur(20px) saturate(180%)",
            boxShadow: "0 12px 30px rgba(0, 0, 0, 0.36)",
            fontSize: "13px",
            padding: "8px 14px"
          }
        }}
      />

      <Box className="gcp-content">
        <Box className="gcp-header" onPointerDown={onDragStart}>
          <Text className="gcp-title" fw={600} fz={15}>
            <span
              className="gcp-active-dot"
              style={{ backgroundColor: colorCode }}
            />
            Global Color Picker
          </Text>

          {onClose && (
            <UnstyledButton
              className="gcp-close-btn"
              aria-label="Close Global Color Picker"
              onClick={onClose}>
              <IconX size={16} stroke={2} />
            </UnstyledButton>
          )}
        </Box>

        <Box className="gcp-glass-panel">
          <ColorDetails colorCode={colorCode} />
        </Box>

        <Box className="gcp-glass-panel">
          <Group justify="space-between" mb={safeHistory.length >= 1 ? 8 : 0}>
            <Group gap={6}>
              <IconListDetails size="0.9rem" color="#aeb8cc" />
              <Text c="#c4cde0" fz={13} fw={500}>
                History color
              </Text>
            </Group>

            <Group justify="flex-end" gap={4}>
              <Tooltip
                label="Color details"
                withArrow
                zIndex={2147483647}
                portalProps={
                  portalTarget ? { target: portalTarget } : undefined
                }>
                <UnstyledButton
                  className="gcp-details-trigger"
                  aria-label="Open color details"
                  onClick={() => setDetailsOpened(true)}>
                  <IconPalette size="1.0rem" />
                </UnstyledButton>
              </Tooltip>
              {safeHistory.length >= 1 && (
                <RemoveColoHistComp onClearHistory={clearHistory} />
              )}
            </Group>
          </Group>

          <HistorySwatches
            colors={safeHistory}
            activeColor={colorCode}
            onSelect={applyColor}
          />
        </Box>

        <Card className="gcp-glass-dock" radius="xl" withBorder>
          <Group justify="space-between" wrap="nowrap">
            <Group gap="xs" wrap="nowrap">
              <ColorDropper
                onPickColor={(pickedHex) => {
                  applyColor(pickedHex)
                  appendColorToHistory(pickedHex)
                }}
                onPickStart={onPickStart}
                onPickEnd={onPickEnd}
              />
              <CopyColor colorCode={colorCode} />
              <SaveCurrentColor pushCurrentColor={pushCurrentColor} />
            </Group>

            <ColorInput
              className="gcp-color-input"
              aria-label="Current color hex value"
              size="md"
              withEyeDropper={false}
              value={inputValue}
              radius="lg"
              popoverProps={{
                zIndex: 2147483647,
                position: "bottom",
                classNames: { dropdown: "gcp-glass-popover" },
                ...(portalTarget
                  ? { portalProps: { target: portalTarget } }
                  : {})
              }}
              onChange={(value) => {
                setInputValue(value)
                const normalized = normalizeHex(value)
                if (normalized) {
                  cachedColorCode = normalized
                  setColorCode(normalized)
                }
              }}
              onChangeEnd={(value) => {
                const normalized = normalizeHex(value)
                if (normalized) {
                  applyColor(normalized)
                } else {
                  setInputValue(colorCode)
                }
              }}
              onBlur={() => {
                setInputValue(colorCode)
              }}
            />
          </Group>
        </Card>
      </Box>

      {detailsOpened && (
        <ColorDetailsModal
          activeColor={colorCode}
          getAnchorRect={getAnchorRect}
          onClose={() => setDetailsOpened(false)}
          onSelectColor={applyColor}
        />
      )}
    </Box>
  )
}
