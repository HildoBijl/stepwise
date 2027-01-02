import { describe, expect, it } from 'vitest'

import { degreesToRadians } from '@step-wise/js-utils'
import { Vector } from '@step-wise/geometry'
import { isForce, isMoment } from '@step-wise/engineering-mechanics'

import bundle from './index.ts'

describe('support reaction directions', () => {
	it('aligns the reaction forces and moment opening with every support and beam rotation', async () => {
		for (const definition of Object.values(bundle.exercises)) {
			for (let wallRotation = 0; wallRotation < 360; wallRotation += 30) {
				for (const beamRotation of [-30, 0, 30]) {
					const solution = await definition.getSolution({ parameters: { wallRotation, beamRotation }, staticSolution: {}, inputDependency: undefined, context: undefined })
					const loads = solution.loads!
					const normal = Vector.fromPolar(1, degreesToRadians(wallRotation))
					const forces = loads.filter(isForce)
					expect(Vector.fromPolar(1, -forces[0].angle).distanceTo(normal)).toBeCloseTo(0)
					if (forces.length === 2) expect(Vector.fromPolar(1, -forces[1].angle).dotProduct(normal)).toBeCloseTo(0)
					const moment = loads.find(isMoment)
					if (moment) expect(Vector.fromPolar(1, -moment.openingDirection).distanceTo(Vector.fromPolar(1, degreesToRadians(wallRotation + beamRotation)))).toBeCloseTo(0)
				}
			}
		}
	})
})
