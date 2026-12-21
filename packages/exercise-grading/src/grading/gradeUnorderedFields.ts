import { getMaximumOneToOneMatching } from '@step-wise/js-utils'
import type { GradingResult } from '@step-wise/input-exercises'

import { getFieldValues } from './getFieldValues.ts'
import type { FieldGrader, GradingData } from './types.ts'

// Given grading data, a set of fields and a grading function, determine if there's a matching so that all fields are correct.
export function gradeUnorderedFields<TSolution extends Record<string, unknown>, TKey extends keyof TSolution & string>(data: GradingData<TSolution>, fieldIds: readonly TKey[], grade: FieldGrader<NoInfer<TSolution[TKey]>>): GradingResult {
	// Extract the given and expected values.
	if (new Set(fieldIds).size !== fieldIds.length) throw new Error('Unordered grading requires unique field IDs.')
	const values = fieldIds.map(fieldId => getFieldValues(data, fieldId))

	// Compare each given with each expected value. Try to find a matching.
	const candidates = values.map(({ answer }) => values.map(({ expected }) => grade(answer, expected)))
	const matching = getMaximumOneToOneMatching(candidates.map(row => row.map(result => result.correct)))

	// Set up the grading result.
	const correct = matching.every(match => match !== undefined)
	const report = Object.fromEntries(matching.map((match, index) => [fieldIds[index], match === undefined ? { correct: false } : candidates[index][match]]))
	return { correct, report }
}
