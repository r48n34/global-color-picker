import { ActionIcon, Tooltip } from "@mantine/core"
import IconCircleCheck from "@tabler/icons-react/icons/IconCircleCheck"
import IconCopy from "@tabler/icons-react/icons/IconCopy"
import { useEffect, useRef, useState } from "react"

import { toCopyBoard } from "../utilis/utilis"
import { usePortalTarget } from "./PortalContext"

type CopyColorProps = {
  colorCode: string
}

function CopyColor({ colorCode }: CopyColorProps) {
  const [copied, setCopied] = useState(false)
  const resetTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const portalTarget = usePortalTarget()

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) {
        clearTimeout(resetTimerRef.current)
      }
    }
  }, [])

  return (
    <Tooltip
      label="Copy current value"
      withArrow
      zIndex={2147483647}
      portalProps={portalTarget ? { target: portalTarget } : undefined}>
      <ActionIcon
        className="gcp-action-btn"
        aria-label="Copy current color value"
        size="lg"
        radius="lg"
        color="#e4eaf5"
        variant="subtle"
        disabled={copied}
        onClick={async () => {
          const ok = await toCopyBoard(colorCode)
          if (!ok) return

          setCopied(true)
          if (resetTimerRef.current) {
            clearTimeout(resetTimerRef.current)
          }
          resetTimerRef.current = setTimeout(() => {
            resetTimerRef.current = null
            setCopied(false)
          }, 1200)
        }}>
        {copied ? (
          <IconCircleCheck color="#2d8660" size="1.225rem" />
        ) : (
          <IconCopy size="1.225rem" />
        )}
      </ActionIcon>
    </Tooltip>
  )
}

export default CopyColor
