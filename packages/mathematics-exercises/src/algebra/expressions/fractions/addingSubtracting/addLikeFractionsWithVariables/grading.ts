import type { Expression } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { expressionRequirements as requirements, gradeExpression } from '@step-wise/mathematics-grading'

type Solution = { expression: Expression, singleFraction: Expression, bracketsExpanded: Expression, ans: Expression }

export function gradeInput(data: GradingData<Solution>, step: number) {
	const { expression: original } = data.solution!
	const singleFraction = [requirements.isFractionLike, requirements.noNestedFractions]
	const expanded = [...singleFraction, requirements.noUnexpandedBrackets]
	switch (step) {
		case 1: return gradeFields(data, { singleFraction: (answer, expected) => gradeExpression(answer, expected, { original, requirements: singleFraction }) })
		case 2: return gradeFields(data, { bracketsExpanded: (answer, expected) => gradeExpression(answer, expected, { original, requirements: expanded }) })
		default: return gradeFields(data, { ans: (answer, expected) => gradeExpression(answer, expected, { original, requirements: [...expanded, requirements.noSimilarTerms] }) })
	}
}
