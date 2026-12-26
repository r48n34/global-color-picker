import { ActionIcon, Tooltip } from "@mantine/core"
import IconFileSymlink from "@tabler/icons-react/icons/IconFileSymlink"

import { usePortalTarget } from "./PortalContext"

type SaveCurrentColorProps = {
  pushCurrentColor: () => void
}

function SaveCurrentColor({ pushCurrentColor }: SaveCurrentColorProps) {
  const portalTarget = usePortalTarget()

  return (
    <Tooltip
      label="Save current color to history"
      withArrow
      zIndex={2147483647}
      portalProps={portalTarget ? { target: portalTarget } : undefined}>
      <ActionIcon
        className="gcp-action-btn"
        aria-label="Save current color to history"
        size="lg"
        radius="lg"
        color="#e4eaf5"
        onClick={pushCurrentColor}
        variant="subtle">
        <IconFileSymlink size="1.225rem" />
      </ActionIcon>
    </Tooltip>
  )
}

export default SaveCurrentColor
