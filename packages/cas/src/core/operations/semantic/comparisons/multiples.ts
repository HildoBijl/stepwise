import { type ExpressionSettingsOptions } from '@step-wise/math-input-value'

import { type ExpressionNode, fraction } from '../../../construction/index.ts'

import { multiply, isInteger, isZero, isNumeric, isRational, isPolynomial } from '../../structural/index.ts'
import { normalize, normalizationRequirements, simplify } from '../../simplification/index.ts'
import { getPolynomialMultiple } from '../../simplification/rules/utils/polynomials.ts'

import { getPolynomialFraction } from './polynomialFractions.ts'

export function isConstantMultiple(a: ExpressionNode, b: ExpressionNode, settings: ExpressionSettingsOptions = {}): boolean {
	const normalized = normalizePair(a, b, settings)
	if (isZero(normalized.a) || isZero(normalized.b)) return isZero(normalized.a) === isZero(normalized.b)
	const quotient = normalizeQuotient(normalized.a, normalized.b, settings)
	return quotient !== false && isNumeric(quotient)
}

export function isIntegerMultiple(a: ExpressionNode, b: ExpressionNode, settings: ExpressionSettingsOptions = {}): boolean {
	const normalized = normalizePair(a, b, settings)
	if (isZero(normalized.a) || isZero(normalized.b)) return isZero(normalized.a) === isZero(normalized.b)
	const quotient = normalizeQuotient(normalized.a, normalized.b, settings)
	return quotient !== false && isInteger(quotient)
}

function normalizePair(a: ExpressionNode, b: ExpressionNode, settings: ExpressionSettingsOptions) {
	return {
		a: simplify(a, settings, normalize),
		b: simplify(b, settings, normalize),
	}
}

function normalizeQuotient(a: ExpressionNode, b: ExpressionNode, settings: ExpressionSettingsOptions = {}): ExpressionNode | false {
	const simplifyPolynomial = (node: ExpressionNode) => simplify(node, settings, normalize)
	const multiple = getPolynomialMultiple(a, b, simplifyPolynomial)
	if (multiple !== undefined) return multiple

	// For rational expressions, cross-multiply to compare two polynomials without computing their GCD.
	if (isRational(a) && isRational(b) && (!isPolynomial(a) || !isPolynomial(b))) {
		const left = getPolynomialFraction(a, settings)
		const right = getPolynomialFraction(b, settings)
		if (left && right) {
			const numerator = simplify(multiply(left.numerator, right.denominator), settings, normalizationRequirements)
			const denominator = simplify(multiply(right.numerator, left.denominator), settings, normalizationRequirements)
			const multiple = getPolynomialMultiple(numerator, denominator, simplifyPolynomial)
			if (multiple !== undefined) return multiple
		}
	}
	return simplify(fraction(a, b), settings, normalize)
}
