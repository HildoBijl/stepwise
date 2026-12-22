import { type Expression, expressionComparisons } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { expressionRequirements as requirements, gradeExpression } from '@step-wise/mathematics-grading'

type Solution = { expression: Expression, expanded: Expression, numbersMerged: Expression, ans: Expression }

export function gradeInput(data: GradingData<Solution>, step: number) {
	const prerequisites = [requirements.changedFrom(data.solution!.expression), requirements.noUnexpandedBrackets]
	switch (step) {
		case 1: return gradeFields(data, { expanded: (answer, expected) => gradeExpression(answer, expected, { prerequisites }) })
		case 2: return gradeFields(data, { numbersMerged: (answer, expected) => gradeExpression(answer, expected, { prerequisites, requirements: [requirements.mergedProductNumbers] }) })
		default: return gradeFields(data, { ans: (answer, expected) => gradeExpression(answer, expected, { prerequisites, comparison: expressionComparisons.areEqualExceptOrder }) })
	}
}
