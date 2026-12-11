import { describe, expect, it } from 'vitest'

import { DrawingCoordinateSystem } from '@step-wise/drawing'
import type { DrawingPointer } from '@step-wise/drawing-inputs'
import { ForceType, MomentType } from '@step-wise/engineering-mechanics'
import { Vector } from '@step-wise/geometry'

import { getLoadFromGesture } from './loadFromGesture.ts'

const coordinates = new DrawingCoordinateSystem({ width: 400, height: 300 })
const options = { allowMoments: true, minimumDragDistance: 12, maximumMomentDistance: 60 }

function pointer(position: Vector, snappedPosition = position, isSnapped = true, isSnappedTwice = false): DrawingPointer {
	return {
		position, snappedPosition,
		clientPosition: position, snappedClientPosition: snappedPosition,
		pixelPosition: position, snappedPixelPosition: snappedPosition,
		isInside: true, snapLines: [], isSnapped, isSnappedTwice, pointerType: 'mouse',
		modifiers: { alt: false, ctrl: false, meta: false, shift: false },
	}
}

describe('load gestures', () => {
	const start = pointer(new Vector(100, 150))
	it('creates a force with its tail at the start of a long upward drag', () => {
		const current = pointer(new Vector(100, 65))
		expect(getLoadFromGesture({ kind: 'draw', start, current }, coordinates, options)).toMatchObject({
			type: ForceType, angle: 3 * Math.PI / 2, position: start.position, applicationPointAt: 'start',
		})
	})

	it('creates a clockwise moment when dragged below a horizontal guide', () => {
		const current = pointer(new Vector(135, 160), new Vector(135, 150))
		expect(getLoadFromGesture({ kind: 'draw', start, current }, coordinates, options)).toMatchObject({
			type: MomentType, clockwise: true, openingDirection: 0, position: start.position,
		})
		expect(getLoadFromGesture({ kind: 'draw', start, current }, coordinates, { ...options, allowMoments: false })?.type).toBe(ForceType)
	})

	it('anchors the arrowhead at a snapped intersection', () => {
		const current = pointer(new Vector(145, 150), undefined, true, true)
		expect(getLoadFromGesture({ kind: 'draw', start, current }, coordinates, options)).toMatchObject({
			type: ForceType, position: current.position, applicationPointAt: 'end',
		})
	})

	it('discards unsnapped starts and tiny drags', () => {
		const current = pointer(new Vector(105, 150))
		expect(getLoadFromGesture({ kind: 'draw', start, current }, coordinates, options)).toBeUndefined()
		expect(getLoadFromGesture({ kind: 'draw', start: { ...start, isSnapped: false }, current: pointer(new Vector(200, 150)) }, coordinates, options)).toBeUndefined()
	})
})
