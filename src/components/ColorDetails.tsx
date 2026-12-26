import { Box, Text, UnstyledButton } from "@mantine/core"
import { useMemo } from "react"

import { hexToHSL, hexToRgb, toCopyBoard } from "~utilis/utilis"

type ColorDetailsProps = {
  colorCode: string
}

function ColorDetails({ colorCode = "#FFFFFF" }: ColorDetailsProps) {
  const rgb = useMemo(() => hexToRgb(colorCode), [colorCode])
  const hsl = useMemo(() => hexToHSL(colorCode), [colorCode])

  return (
    <Box className="gcp-details-grid">
      <UnstyledButton
        className="gcp-detail-tile"
        aria-label={`Copy hex color ${colorCode}`}
        onClick={() => void toCopyBoard(colorCode)}>
        <Box>
          <Text className="gcp-detail-label" fz={10}>
            Hex
          </Text>
          <Text className="gcp-detail-value" fz={13} fw={600}>
            {colorCode}
          </Text>
        </Box>
      </UnstyledButton>

      <UnstyledButton
        className="gcp-detail-tile"
        aria-label={`Copy RGB color ${rgb}`}
        onClick={() => void toCopyBoard(rgb)}>
        <Box>
          <Text className="gcp-detail-label" fz={10}>
            RGB
          </Text>
          <Text className="gcp-detail-value" fz={13} fw={600}>
            {rgb}
          </Text>
        </Box>
      </UnstyledButton>

      <UnstyledButton
        className="gcp-detail-tile"
        aria-label={`Copy HSL color ${hsl}`}
        onClick={() => void toCopyBoard(hsl)}>
        <Box>
          <Text className="gcp-detail-label" fz={10}>
            HSL
          </Text>
          <Text className="gcp-detail-value" fz={13} fw={600}>
            {hsl}
          </Text>
        </Box>
      </UnstyledButton>
    </Box>
  )
}

export default ColorDetails
