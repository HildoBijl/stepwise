import { useTheme } from '@mui/material'

import { Square } from '@step-wise/drawing'

import { useDrawingInput } from '../pointer/index.ts'

export function DragMarker() {
	const { palette } = useTheme()
	const { gesture } = useDrawingInput()
	if (gesture?.kind !== 'draw') return null
	return <Square center={gesture.start.snappedPosition} side={{ pixelDistance: 6 }} fill={palette.primary.main} />
}
