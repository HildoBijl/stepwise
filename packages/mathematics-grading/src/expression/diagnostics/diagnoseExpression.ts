import { type Expression, expressionComparisons } from '@step-wise/cas'
import type { GradingNote } from '@step-wise/input-exercises'

import { type FractionDiagnosticCode, diagnoseFraction, diagnoseInvertedFraction } from './fractions.ts'
import { type ProductDiagnosticCode, type SumDiagnosticCode, diagnoseProduct, diagnoseSum } from './sumsAndProducts.ts'

export type ExpressionDiagnosticCode = SumDiagnosticCode | ProductDiagnosticCode | FractionDiagnosticCode | 'wrongSign' | 'equivalentExpression' | 'nonEquivalentExpression' | 'notNumeric' | 'tooHigh' | 'tooLow'
export type { SumDiagnosticCode, ProductDiagnosticCode, FractionDiagnosticCode }

// Diagnosis for sign errors.
function diagnoseWrongSign(answer: Expression, expected: Expression) {
	if (!expected.isZero() && expressionComparisons.areEquivalent(answer, expected.negate()) && !expressionComparisons.areEquivalent(answer, expected)) return { code: 'wrongSign' } as const
}

// Diagnosis for errors within numeric expressions.
function diagnoseNumeric(answer: Expression, expected: Expression) {
	if (!expected.isNumeric()) return
	if (!answer.isNumeric()) return { code: 'notNumeric' } as const

	// Check numeric values within a try/catch in case of nonsingular expressions.
	try {
		const actual = answer.toNumber()
		const target = expected.toNumber()
		if (Number.isFinite(actual) && Number.isFinite(target) && actual !== target) return { code: actual > target ? 'tooHigh' : 'tooLow' } as const
	} catch {
		return undefined
	}
}

// Generic check to analyse the structure of an expression.
export function diagnoseExpressionStructure(answer: Expression, expected: Expression): GradingNote<SumDiagnosticCode | ProductDiagnosticCode | FractionDiagnosticCode> | undefined {
	return diagnoseSum(answer, expected) ?? diagnoseProduct(answer, expected) ?? diagnoseFraction(answer, expected)
}

// Diagnose an unsuccessful comparison, distinguishing equivalent expressions with a different representation.
export function diagnoseExpression(answer: Expression, expected: Expression, equivalent = expressionComparisons.areEquivalent(answer, expected)): GradingNote<ExpressionDiagnosticCode> {
	// On equivalent answers, check if possible simplifications could have been made.
	if (equivalent) {
		const structure = diagnoseSum(answer, expected) ?? diagnoseProduct(answer, expected)
		if (structure?.code === 'unsimplifiedSumTerm' || structure?.code === 'unsimplifiedProductFactor') return structure
		return { code: 'equivalentExpression' }
	}

	// On non-equivalent answers, run structural checks to see where the error may have been.
	return diagnoseWrongSign(answer, expected)
		?? diagnoseExpressionStructure(answer, expected)
		?? diagnoseNumeric(answer, expected)
		?? { code: 'nonEquivalentExpression' }
}

// Export an object with various common expression diagnostics.
export const expressionDiagnostics = {
	compare: diagnoseExpression,
	equivalence: (answer: Expression, expected: Expression) => ({ code: expressionComparisons.areEquivalent(answer, expected) ? 'equivalentExpression' : 'nonEquivalentExpression' } as const),
	structure: diagnoseExpressionStructure,
	sum: diagnoseSum,
	product: diagnoseProduct,
	fraction: diagnoseFraction,
	invertedFraction: diagnoseInvertedFraction,
	wrongSign: diagnoseWrongSign,
	numeric: diagnoseNumeric,
}
