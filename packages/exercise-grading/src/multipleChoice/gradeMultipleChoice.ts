import type { FieldGradeReport, GradingNote } from '@step-wise/input-exercises'
import { type MultipleChoiceSelection, areMultipleChoiceSelectionsEqual } from '@step-wise/value-types'

export type MultipleChoiceIssueCode = 'missingOptions'

// Grade selected options independently and record when a multiple or empty selection misses required options.
export function gradeMultipleChoice(answer: MultipleChoiceSelection, expected: MultipleChoiceSelection): FieldGradeReport<GradingNote<MultipleChoiceIssueCode>> {
	// Grade the full exercise.
	const correct = areMultipleChoiceSelectionsEqual(answer, expected)

	// Walk through subfields to mark them as correct/incorrect individually.
	const selected = Array.isArray(answer) ? answer : [answer]
	const required = Array.isArray(expected) ? expected : [expected]
	const subfields = Object.fromEntries(selected.map(index => [index, { correct: required.includes(index) }]))
	if (correct) return { correct: true, subfields }

	// Check for special cases, like some options being missing.
	const missingOptions = (Array.isArray(answer) || Array.isArray(expected)) && required.some(index => !selected.includes(index))
	return { correct: false, subfields, ...(missingOptions && { issue: { code: 'missingOptions' } }) }
}
