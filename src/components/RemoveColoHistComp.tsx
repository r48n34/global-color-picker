import React from "react";
import { Space, Button, Group, Popover, UnstyledButton, Tooltip, Text } from "@mantine/core";
import { useState } from "react";
import toast from "react-hot-toast";
import { Trash, X, Check } from "tabler-icons-react";

type RemoveColoHistCompProps = {
    setColorArrStore: Function;
}

function RemoveColoHistComp({ setColorArrStore }: RemoveColoHistCompProps) {
    const [opened, setOpened] = useState(false);

    return (
        <Popover
            opened={opened}
            onClose={() => setOpened(false)}
            width={220}
            position="left"
            withArrow
            zIndex={9999}
        >
            <Popover.Target>
                <Tooltip label="Remove all history" withArrow>
                    <UnstyledButton onClick={() => setOpened((v) => !v)} >
                        <Trash size="1.0rem" />
                    </UnstyledButton>
                </Tooltip>
            </Popover.Target>

            <Popover.Dropdown>
                <Text style={{ margin: 0 }}>
                    Are you sure to clear all history color?
                </Text>

                <Space h="xs" />
                <Group justify="space-between">
                    <Button
                        leftSection={<Check size={14}/>}
                        color="red"
                        variant="light"
                        onClick={() => {
                            setColorArrStore([]);
                            setOpened(false);
                            toast.success('Success to clear')
                        }}>
                        Yes
                    </Button>
                    <Button
                        leftSection={<X size={14}/>}
                        variant="light"
                        onClick={() => setOpened(false)}
                    >
                        No
                    </Button>
                </Group>
            </Popover.Dropdown>

        </Popover>
    )
}

export default RemoveColoHistComp
