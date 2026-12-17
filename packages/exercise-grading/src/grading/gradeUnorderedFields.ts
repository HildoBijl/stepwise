import type { FieldGradeReport, GradingResult } from '@step-wise/input-exercises'

import { getFieldValues } from './getFieldValues.ts'
import type { FieldGrader, GradingData } from './types.ts'

// Given grading data, a set of fields and a grading function, determine if there's a matching so that all fields are correct.
export function gradeUnorderedFields<TSolution extends Record<string, unknown>, TKey extends keyof TSolution & string>(data: GradingData<TSolution>, fieldIds: readonly TKey[], grade: FieldGrader<NoInfer<TSolution[TKey]>>): GradingResult {
	// Extract the given and expected values.
	if (new Set(fieldIds).size !== fieldIds.length) throw new Error('Unordered grading requires unique field IDs.')
	const values = fieldIds.map(fieldId => getFieldValues(data, fieldId))

	// Compare each given with each expected value. Try to find a matching.
	const candidates = values.map(({ answer }) => values.map(({ expected }) => grade(answer, expected)))
	const matches = findMatches(candidates)

	// Set up the grading result.
	const correct = matches.size === fieldIds.length
	const report = Object.fromEntries(fieldIds.map((fieldId, index) => [fieldId, matches.get(index) ?? { correct: false }]))
	return { correct, report }
}

// Given a matrix of grading reports, try to find a matching so that all are correct.
function findMatches(candidates: readonly FieldGradeReport[][]): Map<number, FieldGradeReport> {
	// Try to match each given answer with a matching expected answer.
	const assignedAnswers = new Map<number, number>()
	const assign = (answer: number, visited: Set<number>): boolean => {
		for (const [expected, result] of candidates[answer].entries()) {
			// Check if we can assign the given answer to the candidate expected answer.
			if (!result.correct || visited.has(expected)) continue
			visited.add(expected)

			// When this expected answer was already assigned, attempt to reassign the other given answer.
			const previousAnswer = assignedAnswers.get(expected)
			if (previousAnswer !== undefined && !assign(previousAnswer, visited)) continue

			// Assign the expected answer to this given answer.
			assignedAnswers.set(expected, answer)
			return true
		}
		return false
	}
	for (const answer of candidates.keys()) assign(answer, new Set())

	// Return the best mapping that could be found. It may or may not be complete.
	return new Map(Array.from(assignedAnswers, ([expected, answer]) => [answer, candidates[answer][expected]]))
}
