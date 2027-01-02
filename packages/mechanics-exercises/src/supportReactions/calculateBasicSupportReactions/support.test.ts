import { describe, expect, it } from 'vitest'

import { Quantity } from '@step-wise/physics-core'
import { createForce, createMoment, isMoment, reverseLoad } from '@step-wise/engineering-mechanics'

import { resolveSolution, resolveStaticSolution } from '@step-wise/input-exercises'

import elevatedLoad from './calculateBasicSupportReactionsFixedWithElevatedLoad.ts'
import { getLoadDirectionIndices } from './support.ts'
import { gradeReactionDiagram } from './common.ts'

describe('getLoadDirectionIndices', () => {
	const externalLoad = createForce({ position: [2, 0], angle: -Math.PI / 2 })
	const reactionForce = createForce({ position: [0, 0], angle: 0 })
	const reactionMoment = createMoment({ position: [0, 0], clockwise: true })
	const solution = [externalLoad, reactionForce, reactionMoment]

	it('matches reordered reactions and detects reversed directions', () => {
		const input = [reverseLoad(reactionMoment), externalLoad, reverseLoad(reactionForce)]
		expect(getLoadDirectionIndices(input, solution)).toEqual([true, false, false])
	})

	it('keeps the solution directions when the input cannot be matched', () => {
		expect(getLoadDirectionIndices(undefined, solution)).toEqual([true, true, true])
		expect(getLoadDirectionIndices([externalLoad], solution)).toEqual([true, true, true])
	})
})

describe('gradeReactionDiagram', () => {
	const external = createForce({ position: [2, 0], angle: -Math.PI / 2 })
	const horizontal = createForce({ position: [0, 0], angle: 0 })
	const vertical = createForce({ position: [0, 0], angle: Math.PI / 2 })
	const solution = [external, horizontal, vertical]

	it('accepts reversed support reactions while preserving the components', () => {
		expect(gradeReactionDiagram([reverseLoad(vertical), external, reverseLoad(horizontal)], solution).correct).toBe(true)
	})

	it('requires the correct direction of the external load and of the reaction components', () => {
		expect(gradeReactionDiagram([reverseLoad(external), horizontal, vertical], solution).correct).toBe(false)
		const diagonal = createForce({ position: [0, 0], angle: Math.PI / 4 })
		expect(gradeReactionDiagram([external, diagonal, vertical], solution).correct).toBe(false)
	})
})

describe('reaction moments', () => {
	it('balances a rightward force acting below the fixed support', async () => {
		const parameters = { l1: new Quantity('4 m'), l2: new Quantity('2 m'), P: new Quantity('5 kN') }
		const staticSolution = await resolveStaticSolution(elevatedLoad, parameters, undefined)
		const solution = (await resolveSolution(elevatedLoad, parameters, undefined, staticSolution, undefined))!
		const moment = solution.loads.find(isMoment)!
		expect(moment.clockwise).toBe(true)
		expect(solution.MA.number).toBeCloseTo(parameters.P.multiply(parameters.l2).number)
	})
})
