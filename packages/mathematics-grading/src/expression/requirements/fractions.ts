import { type Expression, type VariableLike, expressionChecks } from '@step-wise/cas'

import type { GradingRequirement } from '../../grading/index.ts'

// Set up requirements for fractions.
export const fractionRequirements = {
	noFractions: { code: 'hasFraction', test: answer => !expressionChecks.hasFraction(answer) },
	noNestedFractions: { code: 'hasFractionWithinFraction', test: answer => !expressionChecks.hasFractionWithinFraction(answer) },
	noSumsInNumerators: { code: 'hasSumWithinFraction', test: answer => !expressionChecks.hasSumWithinFraction(answer) },
	noUnexpandedNumerators: { code: 'fractionNumeratorHasSumWithinProduct', test: answer => !expressionChecks.hasFractionSatisfying(answer, fraction => expressionChecks.hasSumWithinProduct(fraction.numerator)) },
	simplifiedFractionNumbers: { code: 'unsimplifiedFractionNumbers', test: answer => !expressionChecks.hasUnsimplifiedFractionNumbers(answer) },
	simplifiedFractionFactors: { code: 'unsimplifiedFractionFactors', test: answer => !expressionChecks.hasUnsimplifiedFractionFactors(answer) },
	simplifiedFractions: { code: 'unsimplifiedFraction', test: answer => !expressionChecks.hasUnsimplifiedFractionNumbers(answer) && !expressionChecks.hasUnsimplifiedFractionFactors(answer) },
} as const satisfies Record<string, GradingRequirement<Expression>>

// Set up a custom requirement that a given variable does not appear in the denominator.
export function noVariableInDenominator(variable: VariableLike) {
	return {
		code: 'hasVariableInDenominator',
		test: (answer: Expression) => !expressionChecks.hasVariableInDenominator(answer, variable) || { variable: typeof variable === 'string' ? variable : variable.toString() },
	} as const satisfies GradingRequirement<Expression>
}
