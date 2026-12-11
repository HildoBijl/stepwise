import { describe, expect, it } from 'vitest'

import { createForce } from '@step-wise/engineering-mechanics'
import { type AnyInputExercise, isInputExercise } from '@step-wise/input-exercises'
import { FreeBodyDiagramType, freeBodyDiagramInputValueAdapter } from '@step-wise/mechanics-value-types'

import { exercises } from '../../index.ts'

describe('mechanics exercise value operations', () => {
	it('builds every current exercise with encapsulated value operations', () => {
		const mechanicsExercises = collectExercises(exercises)

		expect(mechanicsExercises).toHaveLength(15)
		mechanicsExercises.forEach(exercise => {
			expect(typeof exercise.valueOperations.serialize).toBe('function')
			expect(typeof exercise.valueOperations.deserialize).toBe('function')
			expect(typeof exercise.valueOperations.interpretInput).toBe('function')
			expect(typeof exercise.valueOperations.toInputValue).toBe('function')
			expect(typeof exercise.valueOperations.areValuesEqual).toBe('function')
		})
	})

	it('uses the shared free-body diagram adapter for solution insertion and submitted input', () => {
		const { valueOperations } = exercises.supportReactions.drawFreeBodyDiagram.exercises.drawFreeBodyDiagram1
		const loads = [createForce({ position: [1, 2], angle: 0 })]
		const inputValue = valueOperations.toInputValue(loads, FreeBodyDiagramType)

		expect(inputValue).toEqual(freeBodyDiagramInputValueAdapter.toInputValue(loads))
		expect(valueOperations.interpretInput({ loads: inputValue })).toEqual({ loads })
	})
})

function collectExercises(value: unknown, exercises: AnyInputExercise[] = [], seen = new WeakSet<object>()): AnyInputExercise[] {
	if (isInputExercise(value)) {
		exercises.push(value)
		return exercises
	}
	if (typeof value !== 'object' || value === null || seen.has(value)) return exercises
	seen.add(value)
	for (const child of Object.values(value)) collectExercises(child, exercises, seen)
	return exercises
}
