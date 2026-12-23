import { type Expression, expressionComparisons } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { type GradingRequirement, expressionRequirements as requirements, gradeExpression } from '@step-wise/mathematics-grading'

const { areEqualExceptOrder, areEquivalent } = expressionComparisons
type Solution = { expression: Expression, sameDenominator: Expression, bracketsExpanded: Expression, ans: Expression }

function getFractions(answer: Expression): Expression[] {
	return answer.isSum() ? answer.terms.flatMap(term => term.find(part => part.isFraction()) ?? []) : []
}

const twoFractions = {
	code: 'notTwoFractions',
	test: answer => answer.isSum() && answer.terms.length === 2 && getFractions(answer).length === 2,
} satisfies GradingRequirement<Expression>
const equalDenominators = {
	code: 'unequalDenominators',
	test: answer => {
		const [left, right] = getFractions(answer)
		return areEquivalent(left.denominator, right.denominator)
	}
} satisfies GradingRequirement<Expression>
const simplifiedNumerators = {
	code: 'unsimplifiedNumerator',
	test: answer => getFractions(answer).every(({ numerator }) => areEqualExceptOrder(numerator.flatten(), numerator.cancel(['expandProductsOfSums', 'combineLikeTerms']))),
} satisfies GradingRequirement<Expression>
const simplifiedNumerator = {
	code: 'unsimplifiedExpression', test: answer => {
		const { numerator } = answer.flatten()
		return areEqualExceptOrder(numerator, numerator.cancel(['expandProductsOfSums', 'combineLikeFactors', 'combineLikeTerms']))
	}
} satisfies GradingRequirement<Expression>

export function gradeInput(data: GradingData<Solution>, step: number) {
	const { expression: original } = data.solution!
	const sameDenominator = [twoFractions, equalDenominators]
	switch (step) {
		case 1: return gradeFields(data, { sameDenominator: (answer, expected) => gradeExpression(answer, expected, { original, requirements: sameDenominator }) })
		case 2: return gradeFields(data, { bracketsExpanded: (answer, expected) => gradeExpression(answer, expected, { original, requirements: [...sameDenominator, simplifiedNumerators] }) })
		default: return gradeFields(data, { ans: (answer, expected) => gradeExpression(answer, expected, { original, requirements: [requirements.isFractionLike, requirements.noNestedFractions, simplifiedNumerator] }) })
	}
}
