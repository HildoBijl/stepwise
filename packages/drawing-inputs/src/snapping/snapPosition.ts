import type { ClientRectangle, DrawingCoordinateSystem } from '@step-wise/drawing'
import { type Vector, type VectorLike, Line, LineSegment } from '@step-wise/geometry'

export type SnapTarget = VectorLike | Line | LineSegment

export type SnappedPosition = {
	readonly position: Vector
	readonly snappedPosition: Vector
	readonly clientPosition: Vector
	readonly snappedClientPosition: Vector
	readonly pixelPosition: Vector
	readonly snappedPixelPosition: Vector
	readonly isInside: boolean
	readonly snapLines: readonly Line[]
	readonly isSnapped: boolean
	readonly isSnappedTwice: boolean
}

// For a set of targets (lines, line segments or points), return the snapping lines. For points, both the horizontal and vertical lines through the point are returned. Duplicates are removed.
export function getSnapLines(targets: readonly SnapTarget[]): Line[] {
	const lines: Line[] = []
	for (const target of targets) {
		const candidates = target instanceof Line ? [target] : target instanceof LineSegment ? [target.line] : [Line.getHorizontalThrough(target), Line.getVerticalThrough(target)]
		for (const line of candidates) {
			if (!lines.some(existing => existing.equals(line))) lines.push(line)
		}
	}
	return lines
}

// Given a client position, snap it to the nearest line within the snap distance. If two lines intersect within the snap distance, snap to the intersection instead. Return the snapped position and the lines that were snapped to.
export function snapPosition(
	clientPosition: Vector,
	lines: readonly Line[],
	coordinateSystem: DrawingCoordinateSystem,
	clientBounds: ClientRectangle,
	snapDistance: number,
): SnappedPosition {
	// Find the snapping lines within snapping distance of the given point. Do so in client coordinates, to not be affected by scaling.
	const toClient = coordinateSystem.drawingToRenderTransformation.then(coordinateSystem.getRenderToClientTransformation(clientBounds))
	const limit = snapDistance ** 2
	const candidates = lines.map(line => {
		const clientLine = toClient.transform(line)
		return { line, clientLine, distance: clientLine.getSquaredDistanceFrom(clientPosition) }
	}).filter(candidate => candidate.distance <= limit).sort((a, b) => a.distance - b.distance)

	// Check all intersections between potential snapping lines, to see if a double-line snap is possible.
	let intersection: Vector | undefined
	let bestDistance = limit
	for (const [index, first] of candidates.entries()) {
		for (const second of candidates.slice(index + 1)) {
			const point = first.clientLine.getIntersection(second.clientLine)
			if (!point) continue
			const distance = point.squaredDistanceTo(clientPosition)
			if (distance > bestDistance || (intersection && distance === bestDistance)) continue
			intersection = point
			bestDistance = distance
		}
	}

	// Find the snapping point: either from an intersection, or otherwise from the nearest single snapping line.
	let snappedClientPosition = clientPosition
	let snapLines: Line[] = []
	const nearest = candidates[0]
	if (intersection) {
		snappedClientPosition = intersection
		snapLines = candidates.filter(({ clientLine }) => clientLine.containsPoint(intersection)).map(({ line }) => line)
	} else if (nearest) {
		snappedClientPosition = nearest.clientLine.getClosestPoint(clientPosition)
		snapLines = [nearest.line]
	}

	// Calculate relevant positions in drawing coordinates.
	const toDrawing = toClient.inverse
	const position = toDrawing.transform(clientPosition)
	const snappedPosition = snapLines.length ? toDrawing.transform(snappedClientPosition) : position

	// Return all relevant data.
	return {
		position,
		snappedPosition,
		clientPosition,
		snappedClientPosition,
		pixelPosition: coordinateSystem.drawingToPixel(position),
		snappedPixelPosition: coordinateSystem.drawingToPixel(snappedPosition),
		isInside: coordinateSystem.containsDrawingPosition(position),
		snapLines,
		isSnapped: snapLines.length > 0,
		isSnappedTwice: snapLines.length > 1,
	}
}
