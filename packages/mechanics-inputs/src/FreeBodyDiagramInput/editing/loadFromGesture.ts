import type { DrawingCoordinateSystem } from '@step-wise/drawing'
import type { DrawingGesture } from '@step-wise/drawing-inputs'
import { type Load, createForce, createMoment } from '@step-wise/engineering-mechanics'

export type LoadGestureOptions = {
	readonly allowMoments: boolean
	readonly minimumDragDistance: number
	readonly maximumMomentDistance: number
}

export function getLoadFromGesture(
	{ start, current }: Extract<DrawingGesture, { kind: 'draw' }>,
	coordinates: DrawingCoordinateSystem,
	{ allowMoments, minimumDragDistance, maximumMomentDistance }: LoadGestureOptions,
): Load | undefined {
	if (!start.isSnapped) return undefined

	// Use render angles for the visible direction, and screen pixels for the gesture thresholds.
	const origin = coordinates.drawingToRender(start.snappedPosition)
	const vector = coordinates.drawingToRender(current.snappedPosition).subtract(origin)
	if (vector.isZero()) return undefined
	const angle = vector.angle

	if (current.isSnappedTwice && current.isInside) {
		return createForce({ position: current.snappedPosition, angle, applicationPointAt: 'end' })
	}

	const distance = current.snappedClientPosition.distanceTo(start.snappedClientPosition)
	if (distance <= minimumDragDistance) return undefined
	if (allowMoments && distance <= maximumMomentDistance) {
		const rawVector = coordinates.drawingToRender(current.position).subtract(origin)
		const difference = rawVector.angle - vector.angle
		return createMoment({ position: start.snappedPosition, openingDirection: angle, clockwise: Math.sin(difference) > 0 })
	}

	return createForce({ position: start.snappedPosition, angle, applicationPointAt: 'start' })
}
