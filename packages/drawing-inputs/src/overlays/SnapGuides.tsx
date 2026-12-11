import { useTheme } from '@mui/material'

import { Line, Square, useDrawingCoordinateSystem } from '@step-wise/drawing'

import type { DrawingPointer } from '../pointer/index.ts'

export function SnapGuides({ pointer }: { pointer: DrawingPointer }) {
	const { palette } = useTheme()
	const coordinates = useDrawingCoordinateSystem()
	const bounds = coordinates.pixelToDrawingTransformation.transform(coordinates.pixelBounds)
	return <>
		{pointer.snapLines.map((line, index) => {
			const segment = bounds.getLineIntersection(line)
			return segment && <Line key={index} positions={[segment.start, segment.end]} stroke={palette.primary.main} opacity={0.4} />
		})}
		<Square center={pointer.snappedPosition} side={{ pixelDistance: 6 }} fill="none" stroke={palette.primary.main} strokeWidth={2} opacity={0.6} />
	</>
}
