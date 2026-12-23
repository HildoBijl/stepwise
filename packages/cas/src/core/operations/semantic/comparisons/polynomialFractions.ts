import type { ExpressionSettingsOptions } from '@step-wise/math-input-value'

import { type ExpressionNode, Integer, negative } from '../../../construction/index.ts'

import { isZero, isMinus, isFraction, isPolynomial } from '../../structural/index.ts'
import { simplify, normalizationRequirements, normalize } from '../../simplification/index.ts'

// If we have a rational or polynomial expression, turn it into a fraction (numerator and denominator) for proper comparison.
export function getPolynomialFraction(node: ExpressionNode, settings: ExpressionSettingsOptions): { numerator: ExpressionNode, denominator: ExpressionNode } | undefined {
	const combined = simplify(node, settings, normalizationRequirements)
	if (isPolynomial(combined)) return { numerator: combined, denominator: Integer.one }
	const unsigned = isMinus(combined) ? combined.node : combined
	if (!isFraction(unsigned) || !isPolynomial(unsigned.numerator) || !isPolynomial(unsigned.denominator)) return undefined
	if (isZero(simplify(unsigned.denominator, settings, normalize))) return undefined
	return { numerator: isMinus(combined) ? negative(unsigned.numerator) : unsigned.numerator, denominator: unsigned.denominator }
}
