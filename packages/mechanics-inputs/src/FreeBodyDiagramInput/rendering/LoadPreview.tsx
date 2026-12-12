import { type DrawingGesture, DragMarker } from '@step-wise/drawing-inputs'
import { defaultEngineeringDiagramColors } from '@step-wise/engineering-diagrams'
import type { Load } from '@step-wise/engineering-mechanics'

import { DiagramLoad } from './DiagramLoad.tsx'

// Render a preview of the load that is being drawn in a free body diagram input.
export function LoadPreview({ gesture, load }: { gesture: DrawingGesture | undefined, load: Load | undefined }) {
	if (gesture?.kind !== 'draw' || !gesture.start.isSnapped) return null
	return load ? <DiagramLoad load={load} color={defaultEngineeringDiagramColors.input} opacity={0.65} /> : <DragMarker />
}
