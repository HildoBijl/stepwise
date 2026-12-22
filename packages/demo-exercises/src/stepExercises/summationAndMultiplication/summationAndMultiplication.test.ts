import { describe, expect, it } from 'vitest'

import type { InputExerciseSolution, StepExerciseMetadata } from '@step-wise/input-exercises'
import { areValuesEqualFromAdapter } from '@step-wise/value-equality'
import { IntegerType, MultipleChoiceType, integerEqualityAdapter } from '@step-wise/value-types'

import summationAndMultiplication1 from './summationAndMultiplication1.ts'
import summationAndMultiplication2 from './summationAndMultiplication2.ts'

function createGradeInputData<TParameters extends Record<string, unknown>, TSolution extends InputExerciseSolution>(metadata: StepExerciseMetadata, parameters: TParameters, solution: TSolution, key: string, value: number) {
	return {
		metadata,
		parameters,
		rawInput: { [key]: key === 'order' ? { type: MultipleChoiceType, value } : { type: IntegerType, value: String(value) } },
		input: { [key]: value },
		inputDependency: undefined,
		solution,
		areValuesEqual: (type: string, inputValue: unknown, expectedValue: unknown, options?: unknown) => {
			if (type !== IntegerType) throw new Error(`Unknown value type: ${type}`)
			return areValuesEqualFromAdapter(integerEqualityAdapter, inputValue, expectedValue, options)
		},
	}
}

describe('summation and multiplication exercises', () => {
	it('checks the field belonging to each step', () => {
		const parameters = { a: 2, b: 3, c: 4, mapping: [0, 1] }
		const solution = { order: 1, ab: 6, ans: 10 }
		const check = (key: string, value: number, step: number) => summationAndMultiplication1.gradeInput(
			createGradeInputData(summationAndMultiplication1.metadata, parameters, solution, key, value),
			step,
		)

		expect(check('ans', 10, 0)).toEqual({ correct: true, report: { ans: { correct: true } } })
		expect(check('order', 1, 1)).toEqual({ correct: true, report: { order: { correct: true, subfields: { 1: { correct: true } } } } })
		expect(check('ab', 6, 2)).toEqual({ correct: true, report: { ab: { correct: true } } })
		expect(check('ans', 10, 3)).toEqual({ correct: true, report: { ans: { correct: true } } })
	})

	it('checks both multiplication substeps independently', () => {
		const parameters = { a: 2, b: 3, c: 4, d: 5, mapping: [0, 1] }
		const solution = { order: 1, ab: 6, cd: 20, ans: 26 }
		const check = (key: string, value: number, step: number, substep = 0) => summationAndMultiplication2.gradeInput(
			createGradeInputData(summationAndMultiplication2.metadata, parameters, solution, key, value),
			step,
			substep,
		)

		expect(check('order', 1, 1)).toEqual({ correct: true, report: { order: { correct: true, subfields: { 1: { correct: true } } } } })
		expect(check('ab', 6, 2, 1)).toEqual({ correct: true, report: { ab: { correct: true } } })
		expect(check('cd', 20, 2, 2)).toEqual({ correct: true, report: { cd: { correct: true } } })
		expect(check('ans', 26, 3)).toEqual({ correct: true, report: { ans: { correct: true } } })
	})
})
