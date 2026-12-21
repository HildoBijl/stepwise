import { type Expression, expressionComparisons } from '@step-wise/cas'
import type { GradingNote } from '@step-wise/input-exercises'

const { areConstantMultiples, areEquivalent } = expressionComparisons

export type FractionDiagnosticCode = 'noFraction' | 'invertedFraction' | 'incorrectNumerator' | 'incorrectDenominator' | 'incorrectFraction' | 'constantMultiple'

// Try to find out what's wrong with the given answer, based on the expected value.
export function diagnoseFraction(answer: Expression, expected: Expression): GradingNote<FractionDiagnosticCode> | undefined {
	// Check for inversion.
	const inverted = diagnoseInvertedFraction(answer, expected)
	if (inverted) return inverted

	// Check for a non-fraction.
	if (!answer.isFractionLike()) return expected.isFractionLike() ? { code: 'noFraction' } : undefined

	// If the given answer is equivalent to the expected answer, don't run any diagnostic.
	if (areEquivalent(answer, expected)) return

	// Ensure that we have a fraction. Then compare numerator and denominator for equivalency.
	const reference = expected.isFractionLike() ? expected : expected.divide(1)
	const numeratorEquivalent = areEquivalent(answer.numerator, reference.numerator)
	const denominatorEquivalent = areEquivalent(answer.denominator, reference.denominator)
	if (numeratorEquivalent && !denominatorEquivalent) return { code: 'incorrectDenominator' }
	if (denominatorEquivalent && !numeratorEquivalent) return { code: 'incorrectNumerator' }

	// Compare the numerator and denominator for constant multiples.
	const numeratorMatches = numeratorEquivalent || areConstantMultiples(answer.numerator, reference.numerator)
	const denominatorMatches = denominatorEquivalent || areConstantMultiples(answer.denominator, reference.denominator)
	if (!numeratorMatches && !denominatorMatches) return { code: 'incorrectFraction' }
	if (!numeratorMatches) return { code: 'incorrectNumerator' }
	if (!denominatorMatches) return { code: 'incorrectDenominator' }

	// Check if the fraction is a constant multiple of the expected answer.
	if (areConstantMultiples(answer, expected)) return { code: 'constantMultiple' }
}

// A specific diagnosis for inverted fractions.
export function diagnoseInvertedFraction(answer: Expression, expected: Expression) {
	if ((expected.isFractionLike() || answer.isFractionLike()) && !expected.isZero() && expressionComparisons.areEquivalent(answer, expected.invert()) && !expressionComparisons.areEquivalent(answer, expected)) return { code: 'invertedFraction' } as const
}
