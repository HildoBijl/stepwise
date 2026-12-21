import { describe, expect, it } from 'vitest'

import { createForce, createMoment } from '@step-wise/engineering-mechanics'

import { gradeFreeBodyDiagram } from './gradeFreeBodyDiagram.ts'

describe('free-body diagram grading', () => {
	const force = createForce({ position: [0, 0], angle: 0 })
	const reverse = createForce({ position: [0, 0], angle: Math.PI })
	const moment = createMoment({ position: [1, 0], clockwise: true })

	it('grades unordered loads using the standard free-body diagram comparisons', () => {
		expect(gradeFreeBodyDiagram([moment, reverse], [force, moment])).toEqual({ correct: true, subfields: { 0: { correct: true }, 1: { correct: true } } })
		expect(gradeFreeBodyDiagram([], [])).toEqual({ correct: true, subfields: {} })
	})

	it('identifies a missing load at a named point', () => {
		expect(gradeFreeBodyDiagram([force], [force, moment], { namedPoints: [{ name: 'B', position: [1, 0] }] })).toEqual({ correct: false, note: { code: 'missingLoads', data: { count: 1, missingIndices: [1], pointName: 'B' } }, subfields: { 0: { correct: true } } })
	})

	it('marks extra loads and retains the verdict for matched loads', () => {
		expect(gradeFreeBodyDiagram([moment, force], [force])).toEqual({ correct: false, note: { code: 'unexpectedLoads', data: { count: 1 } }, subfields: { 0: { correct: false }, 1: { correct: true } } })
	})

	it('diagnoses a direction error if the direction is required', () => {
		expect(gradeFreeBodyDiagram([moment, reverse], [force, moment], { force: { direction: 'equal' } })).toEqual({ correct: false, note: { code: 'incorrectForceDirection', data: { loadIndex: 1, solutionIndex: 0 } }, subfields: { 0: { correct: true }, 1: { correct: false } } })
	})

	it('diagnoses load properties according to the requested comparisons', () => {
		expect(gradeFreeBodyDiagram([moment], [force]).note?.code).toBe('incorrectLoadType')
		expect(gradeFreeBodyDiagram([createForce({ position: [1, 0], angle: 0 })], [force]).note?.code).toBe('incorrectLoadPosition')
		expect(gradeFreeBodyDiagram([createForce({ position: [0, 1], angle: 0 })], [force], { force: { position: 'sameLine' } }).note?.code).toBe('incorrectForceLine')
		expect(gradeFreeBodyDiagram([createMoment({ position: [1, 0], clockwise: false })], [moment], { moment: { direction: 'equal' } }).note?.code).toBe('incorrectMomentDirection')
		expect(gradeFreeBodyDiagram([createForce({ position: [0, 0], angle: 0, applicationPointAt: 'start' })], [createForce({ position: [0, 0], angle: 0, applicationPointAt: 'end' })], { force: { applicationPointAt: 'equal' } }).note?.code).toBe('incorrectApplicationPoint')
		expect(gradeFreeBodyDiagram([createMoment({ position: [1, 0], clockwise: true, openingDirection: Math.PI })], [createMoment({ position: [1, 0], clockwise: true, openingDirection: 0 })], { moment: { openingDirection: 'equal' } }).note?.code).toBe('incorrectOpeningDirection')
	})

	it('supports flexible and strict comparisons on different solution loads', () => {
		expect(gradeFreeBodyDiagram([force, reverse], [force, force], { comparisonForLoad: (_, index) => ({ force: { direction: index === 0 ? 'parallel' : 'equal' } }) }).correct).toBe(true)
	})

	it('automatically requires independent unrestricted force directions at the same point', () => {
		const vertical = createForce({ position: [0, 0], angle: Math.PI / 2 })
		const diagonal = createForce({ position: [0, 0], angle: Math.PI / 4 })
		const options = { force: { direction: 'ignore' as const } }
		expect(gradeFreeBodyDiagram([force, reverse], [force, vertical], options)).toEqual({ correct: false, note: { code: 'parallelForces' }, subfields: { 0: { correct: false }, 1: { correct: false } } })
		expect(gradeFreeBodyDiagram([force, diagonal], [force, vertical], options).correct).toBe(true)
	})

	it('allows parallel forces with prescribed directions or at different points', () => {
		const other = createForce({ position: [1, 0], angle: 0 })
		expect(gradeFreeBodyDiagram([force, reverse], [force, reverse], { force: { direction: 'equal' } }).correct).toBe(true)
		expect(gradeFreeBodyDiagram([force, other], [force, other], { force: { direction: 'ignore' } }).correct).toBe(true)
	})

	it('checks only unrestricted reaction forces when an external force shares their point', () => {
		const vertical = createForce({ position: [0, 0], angle: Math.PI / 2 })
		const diagonal = createForce({ position: [0, 0], angle: Math.PI / 4 })
		const options = { comparisonForLoad: (_: unknown, index: number) => ({ force: { direction: index === 0 ? 'equal' as const : 'ignore' as const } }) }
		expect(gradeFreeBodyDiagram([force, reverse], [force, vertical], options).correct).toBe(true)
		expect(gradeFreeBodyDiagram([diagonal, force, reverse], [force, force, vertical], options).correct).toBe(true)
		expect(gradeFreeBodyDiagram([force, vertical, reverse], [vertical, force, diagonal], options)).toEqual({ correct: false, note: { code: 'parallelForces' }, subfields: { 0: { correct: false }, 1: { correct: true }, 2: { correct: false } } })
	})

	it('infers the directions of single and paired reaction forces', () => {
		const vertical = createForce({ position: [0, 0], angle: Math.PI / 2 })
		const diagonal = createForce({ position: [0, 0], angle: 3 * Math.PI / 4 })
		const options = { reactionLoads: 'all' as const }
		expect(gradeFreeBodyDiagram([vertical], [force], options).note?.code).toBe('incorrectForceDirection')
		expect(gradeFreeBodyDiagram([reverse], [force], options).correct).toBe(true)
		expect(gradeFreeBodyDiagram([reverse, diagonal], [force, vertical], options).correct).toBe(true)
		expect(gradeFreeBodyDiagram([reverse, force], [force, vertical], options).note?.code).toBe('parallelForces')
	})

	it('distinguishes applied loads from reactions at the same point', () => {
		const vertical = createForce({ position: [0, 0], angle: Math.PI / 2 })
		const diagonal = createForce({ position: [0, 0], angle: Math.PI / 4 })
		const otherMoment = createMoment({ position: [1, 0], clockwise: false })
		expect(gradeFreeBodyDiagram([force, reverse], [force, vertical], { reactionLoads: [1] }).correct).toBe(false)
		expect(gradeFreeBodyDiagram([diagonal, vertical, force], [vertical, force, vertical], { reactionLoads: [1, 2] }).correct).toBe(true)
		expect(gradeFreeBodyDiagram([reverse, diagonal, vertical], [force, force, vertical], { reactionLoads: [1, 2] }).correct).toBe(false)
		expect(gradeFreeBodyDiagram([reverse], [force], { reactionLoads: [] }).note?.code).toBe('incorrectForceDirection')
		expect(gradeFreeBodyDiagram([otherMoment], [moment], { reactionLoads: 'all' }).correct).toBe(true)
		expect(gradeFreeBodyDiagram([otherMoment], [moment], { reactionLoads: [] }).note?.code).toBe('incorrectMomentDirection')
	})

	it('infers reaction directions independently at each point and allows overrides', () => {
		const vertical = createForce({ position: [0, 0], angle: Math.PI / 2 })
		const diagonal = createForce({ position: [0, 0], angle: Math.PI / 4 })
		const other = createForce({ position: [1, 0], angle: 0 })
		const otherVertical = createForce({ position: [1, 0], angle: Math.PI / 2 })
		expect(gradeFreeBodyDiagram([reverse, diagonal, otherVertical], [force, vertical, other], { reactionLoads: 'all' }).note?.code).toBe('incorrectForceDirection')
		expect(gradeFreeBodyDiagram([reverse, diagonal], [force, vertical], { reactionLoads: 'all', force: { direction: 'parallel' } }).correct).toBe(false)
		expect(gradeFreeBodyDiagram([reverse, diagonal], [force, vertical], { reactionLoads: 'all', comparisonForLoad: (_, index) => index === 1 ? { force: { direction: 'parallel' } } : {} }).correct).toBe(false)
		expect(gradeFreeBodyDiagram([reverse, diagonal], [force, vertical], { reactionLoads: 'all', force: { position: 'sameLine' } }).correct).toBe(false)
	})
})
