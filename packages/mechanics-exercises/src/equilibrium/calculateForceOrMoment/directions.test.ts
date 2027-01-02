import { describe, expect, it } from 'vitest'

import { Vector } from '@step-wise/geometry'
import { Quantity } from '@step-wise/physics-core'
import { type Force, type Moment } from '@step-wise/engineering-mechanics'
import { resolveSolution } from '@step-wise/input-exercises'

import momentAsked from './calculateForceOrMomentUseMomentsWithMomentAsked.ts'
import onlyForces from './calculateForceOrMomentUseMomentsWithOnlyForces.ts'

function momentAbout(force: Force, magnitude: Quantity, point: Vector): number {
	const arm = force.position.subtract(point)
	const vector = Vector.fromPolar(magnitude.number, -force.angle)
	return arm.x * vector.y - arm.y * vector.x
}

describe('moment equilibrium', () => {
	it('balances the given diagonal force in every quadrant with the calculated reaction moment or force', async () => {
		const points = [new Vector(0, 0), new Vector(2, 1), new Vector(1, 2), new Vector(4, 4)]
		const FD = new Quantity('10 kN')
		for (const up of [false, true]) {
			for (const right of [false, true]) {
				const parameters = { points, FD, angle: 30, up, right }
				const momentSolution = (await resolveSolution(momentAsked, parameters, undefined, {}, undefined))!
				const moment = momentSolution.loads[0] as Moment
				const diagonal = momentSolution.loads[3] as Force
				expect(momentAbout(diagonal, FD, momentSolution.intersection) + (moment.clockwise ? -1 : 1) * momentSolution.MA.number).toBeCloseTo(0)

				for (const horizontal of [false, true]) {
					const forceSolution = (await resolveSolution(onlyForces, { ...parameters, horizontal }, undefined, {}, undefined))!
					const reaction = forceSolution.loads[0]
					const external = forceSolution.loads[3]
					expect(momentAbout(reaction, forceSolution.FA, forceSolution.intersection) + momentAbout(external, FD, forceSolution.intersection)).toBeCloseTo(0)
				}
			}
		}
	})
})
