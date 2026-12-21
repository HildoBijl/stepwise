import type { FieldGradeReport, GradingNote } from '@step-wise/input-exercises'
import { type Quantity, type QuantityEqualityOptionsInput, resolveQuantityEqualityOptions } from '@step-wise/physics-core'

import { type PrecisionNumberIssueCode, type PrecisionNumberAdvisoryCode, getPrecisionNumberGradeReport } from '../precisionNumber/index.ts'
import { type UnitIssueCode, getUnitIssue } from '../unit/index.ts'

// Set up types for the grading reports.
export type QuantityIssueCode = PrecisionNumberIssueCode | UnitIssueCode
export type QuantityGradeReport = FieldGradeReport<GradingNote<QuantityIssueCode>, GradingNote<PrecisionNumberAdvisoryCode>>

// Use the quantity comparison so numerical feedback accounts for unit conversions.
export function gradeQuantity(answer: Quantity, expected: Quantity, options?: QuantityEqualityOptionsInput): QuantityGradeReport {
	// Grade the full quantity.
	const result = expected.checkEquality(answer, options)

	// If the unit is faulty, set up a report for the issue there.
	const minimumTolerance = expected.value.getMinimumAbsoluteTolerance()
	const settings = resolveQuantityEqualityOptions(options, minimumTolerance)
	if (!result.unit.equal) return { correct: false, issue: { code: getUnitIssue(answer.unit, expected.unit, settings.unit) } }

	// The unit is in order. Normalize the units and then set up the report for the precision numbers.
	const simplification = { target: settings.unit.target, combine: true, sort: true, simplifyPrecisionNumber: false }
	const answerNumber = answer.simplify(simplification).number
	const expectedValue = expected.simplify(simplification).value
	const minimumAbsoluteTolerance = Math.max(minimumTolerance, expectedValue.getMinimumAbsoluteTolerance())
	return getPrecisionNumberGradeReport(result.value, answerNumber, expectedValue.number, minimumAbsoluteTolerance)
}
