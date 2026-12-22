import { type Expression, expressionComparisons } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { expressionRequirements as requirements, gradeExpression } from '@step-wise/mathematics-grading'

type Solution = { expression: Expression, ans: Expression }

export function gradeInput(data: GradingData<Solution & { bracketsExpanded: Expression, numbersSimplified: Expression }>, step: number) {
	const prerequisites = [requirements.changedFrom(data.solution!.expression), requirements.noProductsInPowerBases]
	switch (step) {
		case 1: return gradeFields(data, { bracketsExpanded: (answer, expected) => gradeExpression(answer, expected, { prerequisites }) })
		case 2: return gradeFields(data, { numbersSimplified: (answer, expected) => gradeExpression(answer, expected, { prerequisites, requirements: [requirements.mergedProductNumbers] }) })
		default: return gradeFields(data, { ans: (answer, expected) => gradeExpression(answer, expected, { prerequisites, comparison: expressionComparisons.areEqualExceptOrder }) })
	}
}

export function gradeNestedPowerInput(data: GradingData<Solution & { powersReduced: Expression }>, step: number) {
	const prerequisites = [requirements.changedFrom(data.solution!.expression), requirements.noPowersInPowerBases]
	if (step === 1) return gradeFields(data, { powersReduced: (answer, expected) => gradeExpression(answer, expected, { prerequisites }) })
	return gradeFields(data, { ans: (answer, expected) => gradeExpression(answer, expected, { prerequisites, comparison: expressionComparisons.areEqualExceptOrder }) })
}
