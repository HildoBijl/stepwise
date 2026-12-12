import type { DrawingCoordinateSystem } from '@step-wise/drawing'
import type { DrawingObjectId } from '@step-wise/drawing-inputs'
import { defaultForceLengthInPixels, defaultMomentRadiusInPixels } from '@step-wise/engineering-diagrams'
import { type Load, isForce, reverseLoad } from '@step-wise/engineering-mechanics'
import { type Rectangle, LineSegment, Vector } from '@step-wise/geometry'

// Get the indices of the loads that are within a given rectangle in a free body diagram input. This is used for selection and hit testing.
export function getLoadIndicesInRectangle(loads: readonly Load[], rectangle: Rectangle, coordinates: DrawingCoordinateSystem): number[] {
	const bounds = coordinates.drawingToRenderTransformation.transform(rectangle)
	return loads.flatMap((load, index) => {
		const position = coordinates.drawingToRender(load.position)
		if (!isForce(load)) return bounds.intersectsCircle(position, defaultMomentRadiusInPixels) ? [index] : []
		const arrow = Vector.fromPolar(defaultForceLengthInPixels * load.relativeMagnitude, load.angle)
		const segment = load.applicationPointAt === 'start'
			? new LineSegment(position, position.add(arrow))
			: new LineSegment(position.subtract(arrow), position)
		return bounds.intersectsLineSegment(segment) ? [index] : []
	})
}

// When the user clicks on a load, toggle its selection state. If extend is true, add or remove the load from the selection.
export function toggleLoadSelection(index: number, selection: ReadonlySet<DrawingObjectId>, extend: boolean): Iterable<DrawingObjectId> {
	// When not extending the selection, try to select the load. If it was selected, select nothing.
	if (!extend) {
		if (selection.size !== 1 || !selection.has(index)) return [index]
		return []
	} 

	// When extending the selection, toggle the load's selection state.
	if (!extend) return []
	const next = new Set(selection)
	if (next.has(index)) next.delete(index)
	else next.add(index)
	return next
}

// Reverse the selected loads in a free body diagram input when the "reverse" action is triggered.
export function reverseSelectedLoads(loads: Load[], selection: ReadonlySet<DrawingObjectId>): Load[] {
	if (!selection.size) return loads
	return loads.map((load, index) => selection.has(index) ? reverseLoad(load) : load)
}
