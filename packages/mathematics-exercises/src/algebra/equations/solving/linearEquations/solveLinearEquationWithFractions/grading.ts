import { type Equation, type Expression, expressionComparisons } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { equationRequirements, gradeEquation } from '@step-wise/mathematics-grading'

import { gradeSimplifiedAnswer } from '../../grading.ts'

type Solution = { equation: Equation, variables: { x: Expression }, factorMoved: Equation, ans: Expression }

export function gradeFactor(data: GradingData<Solution>, step: number) {
	const { equation: original, variables } = data.solution!
	if (step === 1) return gradeFields(data, { factorMoved: (answer, expected) => gradeEquation(answer, expected, {
		original,
		comparison: { compareSide: expressionComparisons.areEquivalent },
		prerequisites: [equationRequirements.noVariableInDenominator(variables.x)],
	}) })
	return gradeFields(data, { ans: gradeSimplifiedAnswer })
}

export function gradeTermThenFactor(data: GradingData<Solution & { termMoved: Equation }>, step: number) {
	if (step === 1) return gradeFields(data, { termMoved: (answer, expected) => gradeEquation(answer, expected, { original: data.solution!.equation, comparison: { compareSide: expressionComparisons.areEqualExceptOrder } }) })
	return gradeFactor(data, step - 1)
}

export function gradeFactorThenExpand(data: GradingData<Solution & { expanded: Equation }>, step: number) {
	if (step === 2) return gradeFields(data, { expanded: (answer, expected) => gradeEquation(answer, expected, {
		original: data.solution!.equation,
		comparison: { compareSide: expressionComparisons.areEquivalent },
		prerequisites: [equationRequirements.noUnexpandedBrackets],
	}) })
	return gradeFactor(data, step)
}
