import { count } from '@step-wise/js-utils'
import { type Expression, expressionComparisons } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { expressionRequirements as requirements, gradeExpression } from '@step-wise/mathematics-grading'

type Solution = { expression: Expression, firstExpanded: Expression, allExpanded: Expression, ans: Expression }

export function gradeInput(data: GradingData<Solution & { factor2: Expression }>, step: number) {
	const { expression, factor2 } = data.solution!
	const changed = requirements.changedFrom(expression)
	switch (step) {
		case 1: return gradeFields(data, { firstExpanded: (answer, expected) => gradeExpression(answer, expected, { prerequisites: [changed, {
			code: 'wrongBracketsExpanded',
			test: input => !input.some(part => part.isProduct() && part.some(factor => factor.isSum() && !expressionComparisons.areEquivalent(factor, factor2))),
		}] }) })
		case 2: return gradeFields(data, { allExpanded: (answer, expected) => gradeExpression(answer, expected, { prerequisites: [changed, requirements.noUnexpandedBrackets] }) })
		default: return gradeFields(data, { ans: (answer, expected) => gradeExpression(answer, expected, { prerequisites: [changed, requirements.noUnexpandedBrackets], comparison: expressionComparisons.areEqualExceptOrder }) })
	}
}

export function gradeSquaredInput(data: GradingData<Solution & { multiplication: Expression }>, step: number) {
	const changed = requirements.changedFrom(data.solution!.expression)
	const fullyExpanded = [changed, requirements.noUnexpandedBrackets, requirements.noSumsInPowerBases]
	switch (step) {
		case 1: return gradeFields(data, { multiplication: (answer, expected) => gradeExpression(answer, expected, { prerequisites: [changed, requirements.noSumsInPowerBases] }) })
		case 2: return gradeFields(data, { firstExpanded: (answer, expected) => gradeExpression(answer, expected, { prerequisites: [changed, {
			code: 'bracketProductRemains',
			test: input => !input.some(part => part.isProduct() && count(part.factors, factor => factor.isSum()) > 1),
		}] }) })
		case 3: return gradeFields(data, { allExpanded: (answer, expected) => gradeExpression(answer, expected, { prerequisites: fullyExpanded }) })
		default: return gradeFields(data, { ans: (answer, expected) => gradeExpression(answer, expected, { prerequisites: fullyExpanded, comparison: expressionComparisons.areEqualExceptOrder }) })
	}
}
