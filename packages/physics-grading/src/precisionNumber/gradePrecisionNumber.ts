import { numbersEqual } from '@step-wise/js-utils'
import type { FieldGradeReport, GradingNote } from '@step-wise/input-exercises'
import type { PrecisionNumber, PrecisionNumberEqualityOptionsInput, PrecisionNumberEqualityResult } from '@step-wise/physics-core'

// Set up types for the grading reports.
export type PrecisionNumberIssueCode = 'wrongSign' | 'nearby' | 'notZeroNegative' | 'notZeroPositive' | 'tooHigh' | 'tooLow' | 'negativeTooHigh' | 'negativeTooLow' | 'tooManySignificantDigits' | 'tooFewSignificantDigits' | 'tooLargePower' | 'tooSmallPower'
export type PrecisionNumberAdvisoryCode = 'accuracyWarning'
export type PrecisionNumberGradeReport = FieldGradeReport<GradingNote<PrecisionNumberIssueCode>, GradingNote<PrecisionNumberAdvisoryCode>>

// Grade a precision number with the comparison requirements specified by the exercise.
export function gradePrecisionNumber(answer: PrecisionNumber, expected: PrecisionNumber, options?: PrecisionNumberEqualityOptionsInput): PrecisionNumberGradeReport {
	const result = expected.checkEquality(answer, options)
	return getPrecisionNumberGradeReport(result, answer.number, expected.number, expected.getMinimumAbsoluteTolerance())
}

// Share the diagnosis with quantity grading, using values in the units used for comparison.
export function getPrecisionNumberGradeReport(result: PrecisionNumberEqualityResult, answer: number, expected: number, minimumAbsoluteTolerance: number): PrecisionNumberGradeReport {
	// For equality, check whether an accuracy warning is needed.
	if (result.equal) {
		const { number } = result
		const absoluteTolerance = Math.max(minimumAbsoluteTolerance, number.absoluteTolerance / 3)
		const relativeTolerance = number.relativeTolerance / 3
		const accurate = numbersEqual(answer, expected, { absoluteTolerance, relativeTolerance })
		return accurate ? { correct: true } : { correct: true, note: { code: 'accuracyWarning' } }
	}

	// For inequality, add the most pressing issue.
	const code = getPrecisionNumberIssue(result, answer, expected)
	return code ? { correct: false, note: { code } } : { correct: false }
}

// Based on an equality report, find the most pressing issue.
function getPrecisionNumberIssue(result: PrecisionNumberEqualityResult, answer: number, expected: number): PrecisionNumberIssueCode | undefined {
	const { number } = result
	if (!number.equal) {
		if (Math.sign(answer) * Math.sign(expected) === -1) return 'wrongSign'
		if (number.absoluteDifference <= 3 * number.absoluteTolerance || number.relativeDifference <= 3 * number.relativeTolerance) return 'nearby'
		if (answer === 0) return expected < 0 ? 'notZeroNegative' : 'notZeroPositive'
		if (answer < 0) return number.direction > 0 ? 'negativeTooHigh' : 'negativeTooLow'
		return number.direction > 0 ? 'tooHigh' : 'tooLow'
	}
	if (!result.significantDigits.equal) return result.significantDigits.difference > 0 ? 'tooManySignificantDigits' : 'tooFewSignificantDigits'
	if (result.power && !result.power.equal) return result.power.difference > 0 ? 'tooLargePower' : 'tooSmallPower'
}
