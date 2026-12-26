import {
  Box,
  ColorSwatch,
  Group,
  Text,
  Tooltip,
  UnstyledButton
} from "@mantine/core"
import IconCheck from "@tabler/icons-react/icons/IconCheck"
import IconX from "@tabler/icons-react/icons/IconX"
import type React from "react"
import { useEffect, useMemo, useState } from "react"
import { createPortal } from "react-dom"

import { useFloatingDrag } from "~hooks/useFloatingDrag"
import { hexToHSL, hexToRgb, normalizeHex } from "~utilis/color"
import {
  analyzeColor,
  getColorHarmonies,
  getContrastReport,
  getOppositeColor,
  getShades,
  getTints,
  getTones,
  hexToCmyk,
  hexToHsv,
  hexToOklch,
  type HarmonyKind
} from "~utilis/colorAnalysis"
import { toCopyBoard } from "~utilis/utilis"
import ColorRing from "./ColorRing"
import { usePortalTarget } from "./PortalContext"

const DETAILS_WIDTH = 448
const GAP_FROM_MAIN = 14
const VIEWPORT_MARGIN = 18

type TabId = "overview" | "harmonies" | "scales"

type ColorDetailsModalProps = {
  activeColor: string
  getAnchorRect?: () => DOMRect | null
  onClose: () => void
  onSelectColor: (hex: string) => void
}

const HARMONY_OPTIONS: { id: HarmonyKind; label: string }[] = [
  { id: "complementary", label: "Complementary" },
  { id: "analogous", label: "Analogous" },
  { id: "triadic", label: "Triadic" },
  { id: "splitComplementary", label: "Split" },
  { id: "tetradic", label: "Tetradic" }
]

const TABS: { id: TabId; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "harmonies", label: "Ring & Harmonies" },
  { id: "scales", label: "Tints & Tones" }
]

function computeInitialPosition(getAnchorRect?: () => DOMRect | null) {
  const rect = getAnchorRect?.()
  if (rect) {
    // Open cleanly to the left of the main panel if it fits, otherwise to its right
    const leftCandidate = rect.left - DETAILS_WIDTH - GAP_FROM_MAIN
    if (leftCandidate >= VIEWPORT_MARGIN) {
      return { x: leftCandidate, y: rect.top }
    }
    const rightCandidate = rect.right + GAP_FROM_MAIN
    if (rightCandidate + DETAILS_WIDTH <= window.innerWidth - VIEWPORT_MARGIN) {
      return { x: rightCandidate, y: rect.top }
    }
    return { x: rect.left, y: rect.bottom + GAP_FROM_MAIN }
  }

  return {
    x: Math.max(VIEWPORT_MARGIN, window.innerWidth - DETAILS_WIDTH - 484),
    y: VIEWPORT_MARGIN
  }
}

function ContrastBadge({ label, pass }: { label: string; pass: boolean }) {
  return (
    <span className={`gcp-contrast-badge${pass ? " is-pass" : " is-fail"}`}>
      {pass ? (
        <IconCheck size={11} stroke={2.6} aria-hidden="true" />
      ) : (
        <IconX size={11} stroke={2.6} aria-hidden="true" />
      )}
      {label}
    </span>
  )
}

function ColorDetailsModal({
  activeColor,
  getAnchorRect,
  onClose,
  onSelectColor
}: ColorDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<TabId>("overview")
  const [harmonyKind, setHarmonyKind] = useState<HarmonyKind>("complementary")
  const portalTarget = usePortalTarget()

  const { elementRef, position, handleDragStart } = useFloatingDrag({
    panelWidth: DETAILS_WIDTH,
    minVisibleHeight: 260,
    getInitialPosition: () => computeInitialPosition(getAnchorRect)
  })

  // Close only the Details panel on Escape (stop propagation so main overlay stays open)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation()
        onClose()
      }
    }

    window.addEventListener("keydown", onKeyDown, true)
    return () => {
      window.removeEventListener("keydown", onKeyDown, true)
    }
  }, [onClose])

  const normalized = normalizeHex(activeColor) ?? "#FFFFFF"

  const details = useMemo(() => {
    const rgb = hexToRgb(normalized)
    const hsl = hexToHSL(normalized)
    const hsv = hexToHsv(normalized)
    const cmyk = hexToCmyk(normalized)
    const oklch = hexToOklch(normalized)
    const opposite = getOppositeColor(normalized)
    const harmonies = getColorHarmonies(normalized)
    const tints = getTints(normalized, 5)
    const shades = getShades(normalized, 5)
    const tones = getTones(normalized, 5)
    const contrast = getContrastReport(normalized)
    const analysis = analyzeColor(normalized)

    return {
      formats: [
        { label: "HEX", value: normalized },
        { label: "RGB", value: rgb },
        { label: "HSL", value: hsl },
        { label: "HSV", value: hsv.css },
        { label: "CMYK", value: cmyk.css },
        { label: "OKLCH", value: oklch.css }
      ],
      opposite,
      complement: harmonies.complementary[1].hex,
      harmonies,
      tints,
      shades,
      tones,
      contrast,
      analysis
    }
  }, [normalized])

  const activeHarmonySwatches = details.harmonies[harmonyKind]

  const copyHex = (hex: string) => {
    void toCopyBoard(hex)
  }

  const renderScaleStrip = (
    title: string,
    subtitle: string,
    colors: string[]
  ) => (
    <Box className="gcp-scale-section">
      <Group justify="space-between" mb={6}>
        <Text fz={12} fw={600} c="#eef3fc">
          {title}
        </Text>
        <Text fz={11} c="#b8c3d8">
          {subtitle}
        </Text>
      </Group>

      <Box className="gcp-scale-strip">
        {colors.map((hex, index) => (
          <Box key={`${title}-${hex}-${index}`} className="gcp-scale-item">
            <Tooltip
              label={`Copy ${hex}`}
              withArrow
              openDelay={120}
              zIndex={2147483647}
              portalProps={portalTarget ? { target: portalTarget } : undefined}>
              <UnstyledButton
                className="gcp-scale-chip"
                style={{ backgroundColor: hex }}
                aria-label={`Copy ${title.toLowerCase()} color ${hex}`}
                onClick={() => copyHex(hex)}
              />
            </Tooltip>
            <Box className="gcp-scale-meta">
              <span className="gcp-scale-hex">{hex}</span>
              <UnstyledButton
                className="gcp-use-btn"
                aria-label={`Use ${hex} as active color`}
                onClick={() => onSelectColor(hex)}>
                Use
              </UnstyledButton>
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  )

  const panelContent = (
    <Box
      ref={elementRef}
      role="dialog"
      aria-modal="false"
      aria-label="Color Details"
      className="gcp-floating-details"
      style={
        {
          "--gcp-accent": normalized,
          width: `${DETAILS_WIDTH}px`,
          transform: `translate3d(${position.x}px, ${position.y}px, 0)`
        } as React.CSSProperties
      }>
      <div className="gcp-ambient" aria-hidden="true">
        <div className="gcp-orb gcp-orb-primary" />
        <div className="gcp-orb gcp-orb-secondary" />
      </div>

      <Box className="gcp-floating-details-inner">
        <Box className="gcp-header" onPointerDown={handleDragStart}>
          <Group gap={10} wrap="nowrap">
            <ColorSwatch
              color={normalized}
              size={24}
              radius="8px"
              withShadow={false}
              className="gcp-modal-title-swatch"
            />
            <Box>
              <Text fz={14} fw={600} c="#f4f7fc" lh={1.2}>
                Color Details
              </Text>
              <Text fz={11} c="#c4cde0" lh={1.3}>
                {details.analysis.familyName} · {normalized}
              </Text>
            </Box>
          </Group>

          <UnstyledButton
            className="gcp-close-btn"
            aria-label="Close Color Details"
            onClick={onClose}>
            <IconX size={16} stroke={2} />
          </UnstyledButton>
        </Box>

        <Box
          className="gcp-tab-bar"
          role="tablist"
          aria-label="Color details sections">
          {TABS.map((tab) => (
            <UnstyledButton
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`gcp-tab-btn${activeTab === tab.id ? " is-active" : ""}`}
              onClick={() => setActiveTab(tab.id)}>
              {tab.label}
            </UnstyledButton>
          ))}
        </Box>

        <Box className="gcp-details-scroll">
          {activeTab === "overview" && (
            <Box className="gcp-modal-section">
              <Box className="gcp-format-grid">
                {details.formats.map((item) => (
                  <UnstyledButton
                    key={item.label}
                    className="gcp-detail-tile"
                    aria-label={`Copy ${item.label} value ${item.value}`}
                    onClick={() => copyHex(item.value)}>
                    <Text className="gcp-detail-label" fz={10}>
                      {item.label}
                    </Text>
                    <Text className="gcp-detail-value" fz={12} fw={600}>
                      {item.value}
                    </Text>
                  </UnstyledButton>
                ))}
              </Box>

              <Box className="gcp-analysis-chips">
                <span className="gcp-chip">
                  <span className="gcp-chip-key">Luminance</span>
                  {details.analysis.luminancePercent}%
                </span>
                <span className="gcp-chip">
                  <span className="gcp-chip-key">Temp</span>
                  {details.analysis.temperature}
                </span>
                <span className="gcp-chip">
                  <span className="gcp-chip-key">Tone</span>
                  {details.analysis.brightness}
                </span>
                <span className="gcp-chip">
                  <span className="gcp-chip-key">Chroma</span>
                  {details.analysis.saturationLabel}
                </span>
              </Box>

              <Box className="gcp-contrast-grid">
                <Box className="gcp-contrast-card">
                  <Box
                    className="gcp-contrast-preview"
                    style={{ backgroundColor: normalized, color: "#FFFFFF" }}>
                    <span>Aa</span>
                    <span className="gcp-contrast-ratio">
                      {details.contrast.onWhite.ratioLabel}
                    </span>
                  </Box>
                  <Text fz={11} c="#cfd8ea" fw={500}>
                    White text on color
                  </Text>
                  <Box className="gcp-badge-row">
                    <ContrastBadge
                      label="AA"
                      pass={details.contrast.onWhite.aaNormal}
                    />
                    <ContrastBadge
                      label="AAA"
                      pass={details.contrast.onWhite.aaaNormal}
                    />
                    <ContrastBadge
                      label="Large"
                      pass={details.contrast.onWhite.aaLarge}
                    />
                  </Box>
                </Box>

                <Box className="gcp-contrast-card">
                  <Box
                    className="gcp-contrast-preview"
                    style={{ backgroundColor: normalized, color: "#000000" }}>
                    <span>Aa</span>
                    <span className="gcp-contrast-ratio">
                      {details.contrast.onBlack.ratioLabel}
                    </span>
                  </Box>
                  <Text fz={11} c="#cfd8ea" fw={500}>
                    Black text on color
                  </Text>
                  <Box className="gcp-badge-row">
                    <ContrastBadge
                      label="AA"
                      pass={details.contrast.onBlack.aaNormal}
                    />
                    <ContrastBadge
                      label="AAA"
                      pass={details.contrast.onBlack.aaaNormal}
                    />
                    <ContrastBadge
                      label="Large"
                      pass={details.contrast.onBlack.aaLarge}
                    />
                  </Box>
                </Box>
              </Box>
            </Box>
          )}

          {activeTab === "harmonies" && (
            <Box className="gcp-modal-section">
              <Box
                className="gcp-pill-row"
                role="group"
                aria-label="Color harmony modes">
                {HARMONY_OPTIONS.map((option) => (
                  <UnstyledButton
                    key={option.id}
                    className={`gcp-pill-btn${harmonyKind === option.id ? " is-active" : ""}`}
                    aria-pressed={harmonyKind === option.id}
                    onClick={() => setHarmonyKind(option.id)}>
                    {option.label}
                  </UnstyledButton>
                ))}
              </Box>

              <Box className="gcp-ring-layout">
                <ColorRing
                  activeColor={normalized}
                  swatches={activeHarmonySwatches}
                  onSelect={copyHex}
                />

                <Box className="gcp-harmony-list">
                  {activeHarmonySwatches.map((swatch, index) => (
                    <Box
                      key={`${swatch.role}-${swatch.hex}-${index}`}
                      className="gcp-harmony-card">
                      <UnstyledButton
                        className="gcp-harmony-main"
                        aria-label={`Copy ${swatch.role} color ${swatch.hex}`}
                        onClick={() => copyHex(swatch.hex)}>
                        <span
                          className="gcp-harmony-dot"
                          style={{ backgroundColor: swatch.hex }}
                          aria-hidden="true"
                        />
                        <Box className="gcp-harmony-text">
                          <span className="gcp-harmony-role">
                            {swatch.role}
                          </span>
                          <span className="gcp-harmony-hex">{swatch.hex}</span>
                        </Box>
                      </UnstyledButton>
                      {!swatch.isBase && (
                        <UnstyledButton
                          className="gcp-use-btn"
                          aria-label={`Use ${swatch.hex} as active color`}
                          onClick={() => onSelectColor(swatch.hex)}>
                          Use
                        </UnstyledButton>
                      )}
                    </Box>
                  ))}
                </Box>
              </Box>

              <Box className="gcp-compare-row">
                <Box className="gcp-harmony-card">
                  <UnstyledButton
                    className="gcp-harmony-main"
                    aria-label={`Copy hue complement color ${details.complement}`}
                    onClick={() => copyHex(details.complement)}>
                    <span
                      className="gcp-harmony-dot"
                      style={{ backgroundColor: details.complement }}
                      aria-hidden="true"
                    />
                    <Box className="gcp-harmony-text">
                      <span className="gcp-harmony-role">
                        Hue Complement (H+180°)
                      </span>
                      <span className="gcp-harmony-hex">
                        {details.complement}
                      </span>
                    </Box>
                  </UnstyledButton>
                  <UnstyledButton
                    className="gcp-use-btn"
                    aria-label={`Use ${details.complement} as active color`}
                    onClick={() => onSelectColor(details.complement)}>
                    Use
                  </UnstyledButton>
                </Box>

                <Box className="gcp-harmony-card">
                  <UnstyledButton
                    className="gcp-harmony-main"
                    aria-label={`Copy RGB opposite color ${details.opposite}`}
                    onClick={() => copyHex(details.opposite)}>
                    <span
                      className="gcp-harmony-dot"
                      style={{ backgroundColor: details.opposite }}
                      aria-hidden="true"
                    />
                    <Box className="gcp-harmony-text">
                      <span className="gcp-harmony-role">
                        RGB Opposite (Invert)
                      </span>
                      <span className="gcp-harmony-hex">
                        {details.opposite}
                      </span>
                    </Box>
                  </UnstyledButton>
                  <UnstyledButton
                    className="gcp-use-btn"
                    aria-label={`Use ${details.opposite} as active color`}
                    onClick={() => onSelectColor(details.opposite)}>
                    Use
                  </UnstyledButton>
                </Box>
              </Box>
            </Box>
          )}

          {activeTab === "scales" && (
            <Box className="gcp-modal-section">
              {renderScaleStrip("Tints", "Mixed with white", details.tints)}
              {renderScaleStrip("Shades", "Mixed with black", details.shades)}
              {renderScaleStrip(
                "Tones",
                "Mixed with neutral gray",
                details.tones
              )}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  )

  return portalTarget ? createPortal(panelContent, portalTarget) : panelContent
}

export default ColorDetailsModal
