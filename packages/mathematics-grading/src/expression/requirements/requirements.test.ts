import { expect, it } from 'vitest'

import { asExpression, serializeExpression } from '@step-wise/cas'

import { expressionRequirements as requirements } from './index.ts'

it.each([
	['isNumeric', '2+3', 'x+1'],
	['isInteger', '3', '1.2'],
	['isPolynomial', 'x^2+2x+1', '1/x'],
	['isRational', '1/x', 'sqrt(x)'],
	['isSum', 'x+1', '2x'],
	['isProduct', '2x', 'x+1'],
	['isFraction', 'x/2', '2x'],
	['isFractionLike', '-(x/2)', '2x'],
	['isPower', 'x^2', '2x'],
	['isRoot', 'sqrt(x)', 'x^2'],
	['isLogarithm', 'ln(x)', 'x^2'],
	['noFloats', '2x', '1.2x'],
	['noSums', '2x', 'x+1'],
	['noFractions', 'x^2', 'x/2'],
	['noNestedFractions', 'x/2', '1/(2/x)'],
	['noSumsInNumerators', 'x/2+1/2', '(x+1)/2'],
	['noUnexpandedNumerators', '(2x+2)/3', '(2*(x+1))/3'],
	['simplifiedFractionNumbers', '2/3', '4/6'],
	['simplifiedFractionFactors', 'y/z', '(xy)/(xz)'],
	['simplifiedFractions', 'y/z', '(xy)/(xz)'],
	['noPowers', 'x+1', 'x^2'],
	['noProductsInPowerBases', 'x^2*y^2', '(xy)^2'],
	['noPowersInPowerBases', 'x^6', '(x^2)^3'],
	['noUnexpandedPowerBases', 'x^6', '(x^2)^3'],
	['noSumsInPowerBases', 'x^2+2x+1', '(x+1)^2'],
	['mergedPowers', 'x^2', 'x*x'],
	['noUnexpandedBrackets', '2x+2', '2*(x+1)'],
	['noSumsWithinMinus', '-x-1', '-(x+1)'],
	['noSimilarTerms', '5x', '2x+3x'],
	['mergedProductNumbers', '6x', '2*3*x'],
	['noNumberSimplifications', '5', '2+3'],
	['simplifiedExpression', '5x', '2x+3x'],
] as const)('checks the requirement %s', (name, accepted, rejected) => {
	const requirement = requirements[name]
	const expected = asExpression(accepted)
	expect(requirement.test(expected, expected)).toBe(true)
	expect(requirement.test(asExpression(rejected), expected)).toBe(false)
})

it('reports data about the negative exponent and forbidden variables', () => {
	const expected = asExpression('y')
	const power = asExpression('x^(-2)')
	expect(requirements.noNegativeExponents.test(power.add(1), expected)).toEqual({ expression: serializeExpression(power) })
	expect(requirements.noNegativeExponents.test(expected, expected)).toBe(true)
	expect(requirements.noVariable('x').test(asExpression('x+y'), expected)).toEqual({ variable: 'x' })
	expect(requirements.noVariableInDenominator('x').test(asExpression('y/x'), expected)).toEqual({ variable: 'x' })
	expect(requirements.noVariableInDenominator('x').test(asExpression('x/y'), expected)).toBe(true)
})

it('supports explicit reference expressions and selected simplification rules', () => {
	const original = asExpression('2(x+1)')
	const rewritten = asExpression('2x+2')
	expect(requirements.changedFrom(original).test(original, rewritten)).toBe(false)
	expect(requirements.changedFrom(original).test(rewritten, rewritten)).toBe(true)
	expect(requirements.simplifiedWith(['combineLikeFactors']).test(asExpression('x*x'), asExpression('x^2'))).toBe(false)
})
