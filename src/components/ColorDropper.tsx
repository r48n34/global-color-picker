import { ActionIcon, Tooltip } from "@mantine/core"
import IconBallpen from "@tabler/icons-react/icons/IconBallpen"
import { useState } from "react"
import toast from "react-hot-toast"

import { hidePOPUp, openEyesDrop, showPOPUp, timer } from "../utilis/utilis"
import { usePortalTarget } from "./PortalContext"

type ColorDropperProps = {
  onPickColor: (colorHex: string) => void
  onPickStart?: () => void
  onPickEnd?: () => void
}

function ColorDropper({
  onPickColor,
  onPickStart,
  onPickEnd
}: ColorDropperProps) {
  const [isPicking, setIsPicking] = useState(false)
  const portalTarget = usePortalTarget()

  return (
    <Tooltip
      label="Pick Color"
      withArrow
      zIndex={2147483647}
      portalProps={portalTarget ? { target: portalTarget } : undefined}>
      <ActionIcon
        className="gcp-dropper-btn"
        aria-label="Pick color from screen"
        size="xl"
        radius="lg"
        color="blue"
        variant="light"
        disabled={isPicking}
        onClick={async () => {
          setIsPicking(true)
          try {
            if (onPickStart) {
              onPickStart()
            } else {
              hidePOPUp()
            }
            await timer(60)

            const colorHex = await openEyesDrop()
            onPickColor(colorHex)
          } catch (error) {
            const message =
              error instanceof Error ? error.message : String(error)
            if (message !== "Canceled") {
              console.error(error)
              toast.error("Failed to pick color")
            }
          } finally {
            setIsPicking(false)
            if (onPickEnd) {
              onPickEnd()
            } else {
              showPOPUp()
            }
          }
        }}>
        <IconBallpen size="1.625rem" />
      </ActionIcon>
    </Tooltip>
  )
}

export default ColorDropper
