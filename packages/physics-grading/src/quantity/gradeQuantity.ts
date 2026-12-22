import type { FieldGradeReport, GradingNote } from '@step-wise/input-exercises'
import { type Quantity, type QuantityEqualityOptionsInput, resolveQuantityEqualityOptions } from '@step-wise/physics-core'

import { type PrecisionNumberIssueCode, type PrecisionNumberAdvisoryCode, getPrecisionNumberGradeReport } from '../precisionNumber/index.ts'
import { type UnitIssueCode, getUnitIssue } from '../unit/index.ts'

// Set up types for the grading reports.
export type QuantityIssueCode = PrecisionNumberIssueCode | UnitIssueCode
export type QuantityGradeReport = FieldGradeReport<GradingNote<QuantityIssueCode>, GradingNote<PrecisionNumberAdvisoryCode>>
export type QuantityGradingOptions = QuantityEqualityOptionsInput & { requireStandardUnits?: boolean }

// Use the quantity comparison so numerical feedback accounts for unit conversions.
export function gradeQuantity(answer: Quantity, expected: Quantity, { requireStandardUnits = false, ...options }: QuantityGradingOptions = {}): QuantityGradeReport {
	// Check the original unit, including its prefixes, before converting the quantity for comparison.
	if (requireStandardUnits && !answer.unit.isInStandardForm()) return { correct: false, note: { code: 'nonStandardUnit' } }

	// Grade the full quantity.
	const result = expected.checkEquality(answer, options)

	// If the unit is faulty, set up a report for the issue there.
	const settings = resolveQuantityEqualityOptions(options, 0)
	if (!result.unit.equal) return { correct: false, note: { code: getUnitIssue(answer.unit, expected.unit, settings.unit) } }

	// The unit is in order. Normalize the units and then set up the report for the precision numbers.
	const simplification = { target: settings.unit.target, combine: true, sort: true, simplifyPrecisionNumber: false }
	const answerNumber = answer.simplify(simplification).number
	const expectedValue = expected.simplify(simplification).value
	return getPrecisionNumberGradeReport(result.value, answerNumber, expectedValue.number, expectedValue.getMinimumAbsoluteTolerance())
}
