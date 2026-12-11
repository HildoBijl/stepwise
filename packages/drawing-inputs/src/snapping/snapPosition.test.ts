import { expect, it } from 'vitest'

import { type ClientRectangle, DrawingCoordinateSystem } from '@step-wise/drawing'
import { Line, LineSegment, Vector } from '@step-wise/geometry'

import { getSnapLines, snapPosition } from './snapPosition.ts'

const coordinates = new DrawingCoordinateSystem({ width: 400, height: 300, yDirection: 'up' })
const bounds = { left: 10, top: 20, width: 200, height: 150 } satisfies ClientRectangle

it('deduplicates point guides and extends segment guides', () => {
	const lines = getSnapLines([[100, 100], [100, 100], new LineSegment([0, 100], [10, 100])])
	expect(lines).toHaveLength(2)
	expect(lines[0]?.equals(Line.getHorizontalThrough([100, 100]))).toBe(true)
	expect(lines[1]?.equals(Line.getVerticalThrough([100, 100]))).toBe(true)
})

it('prefers a nearby intersection at half scale with the drawing y-axis reversed', () => {
	const lines = getSnapLines([[100, 100]])
	const near = snapPosition(new Vector(66, 126), lines, coordinates, bounds, 10)
	expect(near.position.equals([112, 88])).toBe(true)
	expect(near.snappedPosition.equals([100, 100])).toBe(true)
	expect(near.snappedClientPosition.equals([60, 120])).toBe(true)
	expect(near.isSnappedTwice).toBe(true)
})

it('falls back to the nearest line if the intersection is outside the tolerance', () => {
	const lines = getSnapLines([[100, 100]])
	const near = snapPosition(new Vector(69, 128), lines, coordinates, bounds, 10)
	expect(near.isSnapped).toBe(true)
	expect(near.isSnappedTwice).toBe(false)
	expect(near.snappedClientPosition.equals([69, 120])).toBe(true)

	const far = snapPosition(new Vector(71, 131), lines, coordinates, bounds, 10)
	expect(far.snappedPosition).toBe(far.position)
	expect(far.isSnapped).toBe(false)
})

it('preserves exact snap targets at fractional client scales without rounding their coordinates', () => {
	const fractionalBounds = { left: 393.5, top: 300.203125, width: 378.4, height: 283.8 }
	const target = new Vector(115, 150.125)
	const clientTarget = coordinates.drawingToClient(target, fractionalBounds)
	const lines = getSnapLines([target])

	const intersection = snapPosition(clientTarget.add([2, 2]), lines, coordinates, fractionalBounds, 20)
	expect(intersection.snappedPosition.coordinates).toEqual([115, 150.125])
	const singleGuide = snapPosition(clientTarget.add([40, 2]), lines, coordinates, fractionalBounds, 20)
	expect(singleGuide.snappedPosition.y).toBe(150.125)
})
