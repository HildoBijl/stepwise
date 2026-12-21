import { type Expression, type SimplificationOptionsInput, expressionChecks, expressionComparisons } from '@step-wise/cas'

import type { GradingRequirement } from '../../grading/index.ts'

const { areEqualExceptOrder } = expressionComparisons

// Check for various basic cases where further simplification can be applied.
export const simplificationRequirements = {
	noUnexpandedBrackets: { code: 'hasSumWithinProduct', test: answer => !expressionChecks.hasSumWithinProduct(answer) },
	noSumsWithinMinus: { code: 'hasSumWithinMinus', test: answer => !expressionChecks.hasSumWithinMinus(answer) },
	noSimilarTerms: { code: 'hasSimilarTerms', test: answer => !expressionChecks.hasSimilarTerms(answer) },
	mergedProductNumbers: { code: 'hasUnmergedProductNumbers', test: answer => !expressionChecks.hasUnmergedProductNumbers(answer) },
	noNumberSimplifications: { code: 'hasNumberSimplifications', test: answer => areEqualExceptOrder(answer.removeTrivial(), answer.mergeNumbers()) },
	simplifiedExpression: { code: 'unsimplifiedExpression', test: answer => areEqualExceptOrder(answer.combine(), answer.flatten()) },
} as const satisfies Record<string, GradingRequirement<Expression>>

// Set up a generic requirement for simplification, given certain simplification options.
export function simplifiedWith(options: SimplificationOptionsInput) {
	return { code: 'unsimplifiedExpression', test: (answer: Expression) => areEqualExceptOrder(answer.flatten(options), answer) } as const satisfies GradingRequirement<Expression>
}
