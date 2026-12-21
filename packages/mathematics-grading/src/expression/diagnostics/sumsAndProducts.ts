import { getOneToOneMatching } from '@step-wise/js-utils'
import { type Expression, expressionComparisons } from '@step-wise/cas'
import type { GradingNote } from '@step-wise/input-exercises'

export type SumDiagnosticCode = 'noSum' | 'wrongNumberOfSumTerms' | 'incorrectSumTerm' | 'unsimplifiedSumTerm'
export type ProductDiagnosticCode = 'noProduct' | 'wrongNumberOfProductFactors' | 'incorrectProductFactor' | 'unsimplifiedProductFactor'

// Get a diagnosis about a sum.
export function diagnoseSum(answer: Expression, expected: Expression): GradingNote<SumDiagnosticCode> | undefined {
	if (!expected.isSum()) return
	if (!answer.isSum()) return { code: 'noSum' }
	return diagnoseParts(answer.terms, expected.terms, { count: 'wrongNumberOfSumTerms', incorrect: 'incorrectSumTerm', unsimplified: 'unsimplifiedSumTerm' })
}

// Get a diagnosis about a product.
export function diagnoseProduct(answer: Expression, expected: Expression): GradingNote<ProductDiagnosticCode> | undefined {
	if (!expected.isProduct()) return
	if (!answer.isProduct()) return { code: 'noProduct' }
	return diagnoseParts(answer.factors, expected.factors, { count: 'wrongNumberOfProductFactors', incorrect: 'incorrectProductFactor', unsimplified: 'unsimplifiedProductFactor' })
}

// Match individual terms or factors one-to-one, retaining their submitted order for feedback.
function diagnoseParts<TCode extends string>(answer: Expression[], expected: Expression[], codes: { count: TCode, incorrect: TCode, unsimplified: TCode }): GradingNote<TCode> | undefined {
	// Check the length of the term/factor list.
	if (answer.length !== expected.length) return { code: codes.count, data: { actual: answer.length, expected: expected.length } }

	// Try to match the terms/factors using broad equivalency checks. If a term/factor cannot be matched, then something is off.
	const incorrect = getOneToOneMatching(answer, expected, expressionComparisons.areEquivalent).indexOf(undefined)
	if (incorrect !== -1) return { code: codes.incorrect, data: { index: incorrect } }

	// Try to match factors with a more exact matching. If a term/factor cannot be matched now, it should be simplified further.
	const unsimplified = getOneToOneMatching(answer, expected, expressionComparisons.areEqualExceptOrder).indexOf(undefined)
	if (unsimplified !== -1) return { code: codes.unsimplified, data: { index: unsimplified } }
}
