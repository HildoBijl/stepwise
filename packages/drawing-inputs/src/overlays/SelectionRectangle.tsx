import { useTheme } from '@mui/material'

import { Rectangle } from '@step-wise/drawing'
import type { Rectangle as GeometryRectangle } from '@step-wise/geometry'

export function SelectionRectangle({ rectangle }: { rectangle: GeometryRectangle }) {
	const { palette } = useTheme()
	return <Rectangle rectangle={rectangle} fill={palette.primary.main} fillOpacity={0.12} stroke={palette.primary.main} strokeOpacity={0.65} />
}
