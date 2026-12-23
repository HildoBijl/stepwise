import type { Expression } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { expressionRequirements as requirements, gradeExpression } from '@step-wise/mathematics-grading'

import { getSimplifiedFractionGrader } from '../grading.ts'

type Solution = { expression: Expression, singleFraction: Expression, ans: Expression }

function gradeSingleFraction(data: GradingData<Solution>) {
	return gradeFields(data, { singleFraction: (answer, expected) => gradeExpression(answer, expected, { original: data.solution!.expression, requirements: [requirements.isFractionLike, requirements.noNestedFractions] }) })
}

export function gradeInput(data: GradingData<Solution>, step: number) {
	if (step === 1) return gradeSingleFraction(data)
	return gradeFields(data, { ans: getSimplifiedFractionGrader(data.solution!.expression) })
}

export function gradeNegativePowersInput(data: GradingData<Solution & { withoutNegativeExponents: Expression }>, step: number) {
	if (step === 1) return gradeFields(data, { withoutNegativeExponents: (answer, expected) => gradeExpression(answer, expected, { original: data.solution!.expression, prerequisites: [requirements.noNegativeExponents] }) })
	if (step === 2) return gradeSingleFraction(data)
	return gradeFields(data, { ans: getSimplifiedFractionGrader(data.solution!.expression) })
}
