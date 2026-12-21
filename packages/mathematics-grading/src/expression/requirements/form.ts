import { type Expression, type VariableLike, expressionChecks } from '@step-wise/cas'

import type { GradingRequirement } from '../../grading/index.ts'

// Set up requirements for the form of expressions.
export const formRequirements = {
	isNumeric: { code: 'notNumeric', test: answer => answer.isNumeric() },
	isInteger: { code: 'notInteger', test: answer => answer.isInteger() },
	isPolynomial: { code: 'notPolynomial', test: answer => expressionChecks.isPolynomial(answer) },
	isRational: { code: 'notRational', test: answer => expressionChecks.isRational(answer) },
	isSum: { code: 'noSum', test: answer => answer.flatten().isSum() },
	isProduct: { code: 'noProduct', test: answer => answer.flatten().isProduct() },
	isFraction: { code: 'noFraction', test: answer => answer.flatten().isFraction() },
	isFractionLike: { code: 'noFraction', test: answer => answer.flatten().isFractionLike() },
	isPower: { code: 'noPower', test: answer => answer.isPower() },
	isRoot: { code: 'noRoot', test: answer => answer.isRootFunction() },
	isLogarithm: { code: 'noLogarithm', test: answer => answer.isLogFunction() },
	noFloats: { code: 'hasFloat', test: answer => !answer.containsFloat() },
	noSums: { code: 'hasSum', test: answer => !answer.flatten().isSum() },
} as const satisfies Record<string, GradingRequirement<Expression>>

// A custom check that requires a certain variable to not be present in the expression.
export function noVariable(variable: VariableLike) {
	return {
		code: 'hasVariable',
		test: (answer: Expression) => !answer.dependsOn(variable) || { variable: typeof variable === 'string' ? variable : variable.toString() },
	} as const satisfies GradingRequirement<Expression>
}
