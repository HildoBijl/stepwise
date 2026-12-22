import { type NumberEqualityOptionsInput, checkNumberEquality, ensureInteger } from '@step-wise/js-utils'

import type { FieldGradeReport, GradingNote } from '../report/index.ts'

export type IntegerNoteCode = 'missingMinusSign' | 'unnecessaryMinusSign' | 'tooHigh' | 'tooLow' | 'negativeTooHigh' | 'negativeTooLow'
type IntegerGradeReport = FieldGradeReport<GradingNote<IntegerNoteCode>>

// Grade an integer against the expected value.
export function gradeInteger(answer: number, solution: number, comparison?: NumberEqualityOptionsInput): IntegerGradeReport {
	// Ensure that the input is valid.
	const input = ensureInteger(answer)
	const expected = ensureInteger(solution)

	// Compare the numbers and report on the results.
	const { equal, direction } = checkNumberEquality(input, expected, comparison)
	return equal ? { correct: true } : { correct: false, note: { code: getIntegerNoteCode(input, expected, direction) } }
}

// Determine the problem that occurred causing inequality.
function getIntegerNoteCode(input: number, expected: number, direction: -1 | 0 | 1): IntegerNoteCode {
	if (expected !== 0 && input === -expected) return input > 0 ? 'missingMinusSign' : 'unnecessaryMinusSign'
	if (input < 0) return direction > 0 ? 'negativeTooHigh' : 'negativeTooLow'
	return direction > 0 ? 'tooHigh' : 'tooLow'
}
