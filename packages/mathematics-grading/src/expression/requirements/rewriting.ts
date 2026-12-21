import { type Expression, type ExpressionComparison, expressionComparisons } from '@step-wise/cas'

import type { GradingRequirement } from '../../grading/index.ts'

// Set up a custom requirement to see if an expression changed from the given form.
export function changedFrom(original: Expression, comparison: ExpressionComparison = expressionComparisons.areEqualExceptOrder) {
	return { code: 'originalExpression', test: (answer: Expression) => !comparison(answer, original) } as const satisfies GradingRequirement<Expression>
}
