import { type Expression, expressionComparisons } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { type GradingRequirement, diagnoseExpression, expressionRequirements as requirements, gradeExpression } from '@step-wise/mathematics-grading'

const { areEqualExceptOrder, areEquivalent } = expressionComparisons

type Solution = { expression: Expression, factor: Expression, startingForm: Expression, splitUp: Expression, ans: Expression, check: Expression }

// Check the factor outside the brackets, allowing a negative sign around the product.
function hasFactor(input: Expression, factor: Expression): boolean {
	input = input.flatten()
	const positiveInput = input.isMinus() ? input.argument : input
	const positiveFactor = factor.isMinus() ? factor.argument : factor
	return positiveInput.isProduct() && positiveInput.factors.length === 3 && positiveFactor.isProduct()
		&& positiveFactor.factors.every(subFactor => positiveInput.factors.some(inputFactor => areEqualExceptOrder(inputFactor, subFactor)))
}

function hasSum(input: Expression, expression: Expression): boolean {
	input = input.flatten()
	if (input.isMinus()) input = input.argument
	return input.isProduct() && input.factors.some(factor => factor.isSum() && factor.terms.length === expression.terms.length)
}

export function gradeInput(data: GradingData<Solution>, step: number) {
	const { expression, factor } = data.solution!
	const missingFactor: GradingRequirement<Expression> = { code: 'missingFactor', test: answer => hasFactor(answer, factor) }
	const split: GradingRequirement<Expression> = { code: 'hasFractionBeenSplit', test: answer => hasSum(answer, expression) }
	const diagnoseForm = (answer: Expression, expected: Expression) => {
		if (!hasFactor(answer, factor)) return { code: 'missingFactor' }
		if (!hasSum(answer, expression)) return { code: 'hasFractionBeenSplit' }
		return diagnoseExpression(answer, expected)
	}
	const cancelComparison = (answer: Expression, expected: Expression) => areEqualExceptOrder(answer.cancel(), expected)
	switch (step) {
		case 1: return gradeFields(data, { startingForm: (answer, expected) => gradeExpression(answer, expected, {
			comparison: (input, correct) => areEqualExceptOrder(input.flatten(), correct),
			diagnostics: [(input, correct) => {
				if (!requirements.changedFrom(expression).test(input)) return { code: 'originalExpression' }
				if (!hasFactor(input, factor)) return { code: 'missingFactor' }
				const flattened = input.flatten()
				const product = flattened.isMinus() ? flattened.argument : flattened
				const fraction = product.factors.find(part => part.isFraction())
				if (!fraction || !areEqualExceptOrder(fraction.denominator, factor)) return { code: 'incorrectFractionDenominator' }
				if (!areEqualExceptOrder(fraction.numerator, expression)) return { code: 'incorrectFractionNumerator' }
				return diagnoseExpression(input, correct)
			}],
		}) })
		case 2: return gradeFields(data, { splitUp: (answer, expected) => gradeExpression(answer, expected, {
			prerequisites: [missingFactor, split],
			comparison: (input, correct) => input.flatten().isMinus() === correct.isMinus() && areEquivalent(input, correct),
		}) })
		case 4: return gradeFields(data, { check: (answer, expected) => gradeExpression(answer, expected, { comparison: cancelComparison, prerequisites: [requirements.noUnexpandedBrackets] }) })
		default: return gradeFields(data, { ans: (answer, expected) => gradeExpression(answer, expected, { comparison: cancelComparison, diagnostics: [diagnoseForm] }) })
	}
}
