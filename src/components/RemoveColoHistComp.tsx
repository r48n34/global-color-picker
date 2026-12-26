import {
  Button,
  Group,
  Popover,
  Space,
  Text,
  Tooltip,
  UnstyledButton
} from "@mantine/core"
import IconCheck from "@tabler/icons-react/icons/IconCheck"
import IconTrash from "@tabler/icons-react/icons/IconTrash"
import IconX from "@tabler/icons-react/icons/IconX"
import { useState } from "react"
import toast from "react-hot-toast"

import { usePortalTarget } from "./PortalContext"

type RemoveColoHistCompProps = {
  onClearHistory: () => void
}

function RemoveColoHistComp({ onClearHistory }: RemoveColoHistCompProps) {
  const [opened, setOpened] = useState(false)
  const portalTarget = usePortalTarget()

  return (
    <Popover
      opened={opened}
      onClose={() => setOpened(false)}
      width={230}
      position="left"
      radius="lg"
      withArrow
      zIndex={2147483647}
      classNames={{ dropdown: "gcp-glass-popover" }}
      portalProps={portalTarget ? { target: portalTarget } : undefined}>
      <Popover.Target>
        <Tooltip
          label="Remove all history"
          withArrow
          zIndex={2147483647}
          portalProps={portalTarget ? { target: portalTarget } : undefined}>
          <UnstyledButton
            className="gcp-icon-trigger"
            aria-label="Remove all history"
            onClick={() => setOpened((v) => !v)}>
            <IconTrash size="1.0rem" />
          </UnstyledButton>
        </Tooltip>
      </Popover.Target>

      <Popover.Dropdown>
        <Text style={{ margin: 0 }}>Clear all saved history colors?</Text>

        <Space h="xs" />
        <Group justify="space-between">
          <Button
            radius="xl"
            leftSection={<IconCheck size={14} />}
            color="red"
            variant="light"
            onClick={() => {
              onClearHistory()
              setOpened(false)
              toast.success("History cleared")
            }}>
            Yes
          </Button>
          <Button
            radius="xl"
            leftSection={<IconX size={14} />}
            variant="light"
            onClick={() => setOpened(false)}>
            No
          </Button>
        </Group>
      </Popover.Dropdown>
    </Popover>
  )
}

export default RemoveColoHistComp
