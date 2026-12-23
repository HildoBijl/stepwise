import { type Expression, expressionComparisons } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { type GradingRequirement, gradeExpression } from '@step-wise/mathematics-grading'

import { getSimplifiedFractionGrader } from '../grading.ts'

type Solution = { expression: Expression, numericSimplified: Expression, ans: Expression }

// Only simplify numerical products and fractions in the first step.
const numericSimplified = {
	code: 'unsimplifiedFractionNumbers',
	test: answer => expressionComparisons.areEqualExceptOrder(answer.flatten(['combineNumbersInProducts', 'combineNumbersInFractions']), answer.flatten()),
} satisfies GradingRequirement<Expression>

export function gradeInput(data: GradingData<Solution>, step: number) {
	const { expression: original } = data.solution!
	if (step === 1) return gradeFields(data, { numericSimplified: (answer, expected) => gradeExpression(answer, expected, { original, requirements: [numericSimplified] }) })
	return gradeFields(data, { ans: getSimplifiedFractionGrader(original) })
}
