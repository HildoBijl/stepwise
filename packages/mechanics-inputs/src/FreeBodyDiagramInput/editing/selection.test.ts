import { expect, it } from 'vitest'

import { DrawingCoordinateSystem } from '@step-wise/drawing'
import { createForce } from '@step-wise/engineering-mechanics'
import { Rectangle } from '@step-wise/geometry'

import { getLoadIndicesInRectangle } from './selection.ts'

it.each(['down', 'up'] as const)('hits the visible force shaft in a y-%s view', yDirection => {
	const coordinates = new DrawingCoordinateSystem({ width: 400, height: 300, yDirection })
	const load = createForce({ position: [100, 150], angle: -Math.PI / 2, applicationPointAt: 'start' })
	const makeRectangle = (top: number, bottom: number) => new Rectangle(
		coordinates.renderToDrawing([95, top]),
		coordinates.renderToDrawing([105, bottom]),
	)

	expect(getLoadIndicesInRectangle([load], makeRectangle(95, 110), coordinates)).toEqual([0])
	expect(getLoadIndicesInRectangle([load], makeRectangle(190, 210), coordinates)).toEqual([])
})
