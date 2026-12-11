import type { DrawingCoordinateSystem } from '@step-wise/drawing'
import type { DrawingObjectId } from '@step-wise/drawing-inputs'
import { defaultForceLengthInPixels, defaultMomentRadiusInPixels } from '@step-wise/engineering-diagrams'
import { type Load, isForce, reverseLoad } from '@step-wise/engineering-mechanics'
import { type Rectangle, LineSegment, Vector } from '@step-wise/geometry'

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

export function toggleLoadSelection(index: number, selection: ReadonlySet<DrawingObjectId>, extend: boolean): Iterable<DrawingObjectId> {
	if (!extend && (selection.size !== 1 || !selection.has(index))) return [index]
	if (!extend) return []
	const next = new Set(selection)
	if (next.has(index)) next.delete(index)
	else next.add(index)
	return next
}

export function reverseSelectedLoads(loads: Load[], selection: ReadonlySet<DrawingObjectId>): Load[] {
	if (!selection.size) return loads
	return loads.map((load, index) => selection.has(index) ? reverseLoad(load) : load)
}
