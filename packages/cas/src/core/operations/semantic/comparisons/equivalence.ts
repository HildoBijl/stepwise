import { hasOneToOneMatching } from '@step-wise/js-utils'
import { type ExpressionSettingsOptions } from '@step-wise/math-input-value'

import { type ExpressionNode, Integer, negative } from '../../../construction/index.ts'

import { subtract, multiply, isZero, isMinus, isFraction, isPolynomial, isRational, expandToSingulars } from '../../structural/index.ts'
import { simplify, normalizationRequirements, normalize } from '../../simplification/index.ts'

// Check if two expressions (possibly non-singular) are equivalent.
export function areEquivalent(a: ExpressionNode, b: ExpressionNode, settings: ExpressionSettingsOptions = {}): boolean {
	const aSingulars = expandToSingulars(a)
	const bSingulars = expandToSingulars(b)
	return hasOneToOneMatching(aSingulars, bSingulars, (a, b) => equivalentSingular(a, b, settings))
}

// Check if two singular expressions are equivalent.
function equivalentSingular(a: ExpressionNode, b: ExpressionNode, settings: ExpressionSettingsOptions = {}): boolean {
	// On a fraction, use cross-multiply to avoid polynomial factor cancellation on a large rational difference.
	if (isRational(a) && isRational(b) && (!isPolynomial(a) || !isPolynomial(b))) {
		const left = getPolynomialFraction(a, settings)
		const right = getPolynomialFraction(b, settings)
		if (left && right) return isZero(simplify(subtract(multiply(left.numerator, right.denominator), multiply(right.numerator, left.denominator)), settings, normalize))
	}

	// On non-fractions, subtract and see if it becomes zero.
	return isZero(simplify(subtract(a, b), settings, normalize))
}

// If we have a rational or polynomial expression, turn it into a fraction (numerator and denominator) for proper comparison.
function getPolynomialFraction(node: ExpressionNode, settings: ExpressionSettingsOptions): { numerator: ExpressionNode, denominator: ExpressionNode } | undefined {
	const combined = simplify(node, settings, normalizationRequirements)
	if (isPolynomial(combined)) return { numerator: combined, denominator: Integer.one }
	const unsigned = isMinus(combined) ? combined.node : combined
	if (!isFraction(unsigned) || !isPolynomial(unsigned.numerator) || !isPolynomial(unsigned.denominator)) return undefined
	if (isZero(simplify(unsigned.denominator, settings, normalize))) return undefined
	return { numerator: isMinus(combined) ? negative(unsigned.numerator) : unsigned.numerator, denominator: unsigned.denominator }
}
