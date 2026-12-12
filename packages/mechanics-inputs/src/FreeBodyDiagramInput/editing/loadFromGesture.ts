import type { DrawingCoordinateSystem } from '@step-wise/drawing'
import type { DrawingGesture } from '@step-wise/drawing-inputs'
import { type Load, createForce, createMoment } from '@step-wise/engineering-mechanics'

export type LoadGestureOptions = {
	readonly allowMoments: boolean
	readonly minimumDragDistance: number
	readonly maximumMomentDistance: number
}

// Get the load that is being drawn from a drawing gesture in a free body diagram input.
export function getLoadFromGesture(
	{ start, current }: Extract<DrawingGesture, { kind: 'draw' }>,
	coordinates: DrawingCoordinateSystem,
	{ allowMoments, minimumDragDistance, maximumMomentDistance }: LoadGestureOptions,
): Load | undefined {
	// We require the starting point to be snapped.
	if (!start.isSnapped) return undefined

	// Use render angles for the visible direction, and screen pixels for the gesture thresholds.
	const origin = coordinates.drawingToRender(start.snappedPosition)
	const vector = coordinates.drawingToRender(current.snappedPosition).subtract(origin)
	if (vector.isZero()) return undefined

	// If the endpoint is snapped twice (to a line intersection) then create a force pointing to it.
	const angle = vector.angle
	if (current.isSnappedTwice && current.isInside) return createForce({ position: current.snappedPosition, angle, applicationPointAt: 'end' })

	// If the drag is too short, render nothing.
	const distance = current.snappedClientPosition.distanceTo(start.snappedClientPosition)
	if (distance <= minimumDragDistance) return undefined

	// If moments are allowed, and the drag is short, create a moment.
	if (allowMoments && distance <= maximumMomentDistance) {
		const rawVector = coordinates.drawingToRender(current.position).subtract(origin)
		const difference = rawVector.angle - vector.angle
		return createMoment({ position: start.snappedPosition, openingDirection: angle, clockwise: Math.sin(difference) > 0 })
	}

	// In all other situations create a force connected to the starting point.
	return createForce({ position: start.snappedPosition, angle, applicationPointAt: 'start' })
}
