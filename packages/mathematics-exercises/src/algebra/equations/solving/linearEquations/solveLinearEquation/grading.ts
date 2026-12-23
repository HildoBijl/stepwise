import { type Equation, type Expression, expressionComparisons } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { diagnoseEquation, diagnoseEquationStructure, equationRequirements, gradeEquation } from '@step-wise/mathematics-grading'

import { gradeSimplifiedAnswer } from '../../grading.ts'

type Solution = { equation: Equation, moved: Equation, cleaned: Equation, ans: Expression }

export function gradeWithoutBrackets(data: GradingData<Solution>, step: number) {
	const { equation: original } = data.solution!
	if (step === 1) return gradeFields(data, { moved: (answer, expected) => gradeEquation(answer, expected, { original, comparison: { compareSide: expressionComparisons.areEquivalent, allowNegatingBothSides: true } }) })
	if (step === 2) return gradeFields(data, { cleaned: (answer, expected) => gradeEquation(answer, expected, { original, comparison: { compareSide: expressionComparisons.areEqualExceptOrder, allowNegatingBothSides: true } }) })
	return gradeFields(data, { ans: gradeSimplifiedAnswer })
}

export function gradeWithBrackets(data: GradingData<Solution & { expanded: Equation }>, step: number) {
	if (step === 1) return gradeFields(data, { expanded: (answer, expected) => gradeEquation(answer, expected, { original: data.solution!.equation, prerequisites: [equationRequirements.noUnexpandedBrackets], diagnostics: [diagnoseEquationStructure, diagnoseEquation] }) })
	return gradeWithoutBrackets(data, step - 1)
}
