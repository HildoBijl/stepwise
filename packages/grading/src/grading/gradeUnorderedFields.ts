import { getMaximumOneToOneMatching } from '@step-wise/js-utils'

import type { GradingResult } from '../report/index.ts'

import { getFieldValues } from './getFieldValues.ts'
import type { FieldGrader, GradingData } from './types.ts'

// Given grading data, a set of fields and a grading function, determine if there's a matching so that all fields are correct.
export function gradeUnorderedFields<TSolution extends Record<string, unknown>, TKey extends keyof TSolution & string>(data: GradingData<TSolution>, fieldIds: readonly TKey[], grade: FieldGrader<NoInfer<TSolution[TKey]>>): GradingResult {
	// Extract the given and expected values.
	if (new Set(fieldIds).size !== fieldIds.length) throw new Error('Unordered grading requires unique field IDs.')
	const values = fieldIds.map(fieldId => getFieldValues(data, fieldId))
	return gradeUnorderedValues(Object.fromEntries(fieldIds.map((fieldId, index) => [fieldId, values[index].answer])), values.map(({ expected }) => expected), grade)
}

// Match a variable number of submitted fields to a list of expected values.
export function gradeUnorderedValues<TValue>(answers: Record<string, TValue>, expected: readonly NoInfer<TValue>[], grade: FieldGrader<TValue>): GradingResult {
	// Find a matching between the entries and the solution candidates.
	const entries = Object.entries(answers)
	const candidates = entries.map(([, answer]) => expected.map(value => grade(answer, value)))
	const matching = getMaximumOneToOneMatching(candidates.map(row => row.map(result => result.correct)))

	// Set up the grading result.
	const correct = entries.length === expected.length && matching.every(match => match !== undefined)
	const report = Object.fromEntries(matching.map((match, index) => [entries[index][0], match === undefined ? { correct: false } : candidates[index][match]]))
	return { correct, report }
}
