import type { PropsWithChildren } from 'react'

import { degreesToRadians } from '@step-wise/js-utils'
import type { Expression } from '@step-wise/cas'
import { Transformation, Vector } from '@step-wise/geometry'
import { type PointCollection, DrawingFigure } from '@step-wise/drawing'

// All geometry exercises draw their figures at the same size, with a randomized rotation and possible reflection.
export function GeometryFigure({ points, rotation, reflection, children }: PropsWithChildren<{ points: PointCollection, rotation: number, reflection: boolean }>) {
	let contentTransform = Transformation.fromRotation(rotation)
	if (reflection) contentTransform = Transformation.fromHyperplaneReflection(Vector.getUnitVector(0, 2)).then(contentTransform)
	return <DrawingFigure view={{ type: 'fit', contentTransform, points, maxWidth: 300, maxHeight: 300, margin: 20 }}>{children}</DrawingFigure>
}

export function getRightTrianglePoints(a: Expression, b: Expression) {
	return [
		new Vector(a.toNumber(), 0),
		new Vector(0, 0),
		new Vector(0, b.toNumber()),
	] as const
}

export function getTrianglePoints(b: Expression, c: Expression, angle: Expression) {
	const radians = degreesToRadians(angle.toNumber())
	return [
		new Vector(0, 0),
		new Vector(c.toNumber(), 0),
		new Vector(b.toNumber() * Math.cos(radians), b.toNumber() * Math.sin(radians)),
	] as const
}
