import { type Expression, expressionComparisons, expressionChecks, serializeExpression } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { type GradingDiagnostic, diagnoseExpression, expressionRequirements as requirements, gradeExpression } from '@step-wise/mathematics-grading'

const { areEqualExceptOrder, areEquivalent } = expressionComparisons
type Solution = { expression: Expression, ans: Expression }

function diagnoseIntermediate(hint: 'wrongDenominatorWithLCM' | 'wrongDenominatorWithExpectation'): GradingDiagnostic<Expression> {
	return (answer, expected) => {
		const fraction = answer.flatten()
		if (!fraction.isFractionLike()) return { code: 'noFraction' }
		if (expressionChecks.hasFractionWithinFraction(answer)) return { code: 'hasFractionWithinFraction' }
		if (!areEquivalent(fraction.denominator, expected.denominator)) return { code: hint, data: { denominator: serializeExpression(expected.denominator) } }
		if (!areEquivalent(fraction.numerator, expected.numerator)) return { code: 'wrongNumerator' }
		return diagnoseExpression(answer, expected)
	}
}

export function gradeSingleSumInput(data: GradingData<Solution & { intermediate: Expression }>, step: number) {
	const { expression: original } = data.solution!
	if (step === 1) return gradeFields(data, { intermediate: (answer, expected) => gradeExpression(answer, expected, { original, comparison: areEqualExceptOrder, diagnostics: [diagnoseIntermediate('wrongDenominatorWithLCM')] }) })
	return gradeFields(data, { ans: (answer, expected) => gradeExpression(answer, expected, { original, comparison: areEqualExceptOrder }) })
}

export function gradeTwoSumsInput(data: GradingData<Solution & { numeratorIntermediate: Expression, denominatorIntermediate: Expression }>, step: number) {
	const { expression: original } = data.solution!
	const options = { original, prerequisites: [requirements.isFractionLike, requirements.noNestedFractions] }
	const intermediateGrader = (answer: Expression, expected: Expression) => gradeExpression(answer, expected, { ...options, diagnostics: [diagnoseIntermediate('wrongDenominatorWithExpectation')] })
	switch (step) {
		case 1: return gradeFields(data, { numeratorIntermediate: intermediateGrader })
		case 2: return gradeFields(data, { denominatorIntermediate: intermediateGrader })
		default: return gradeFields(data, { ans: (answer, expected) => gradeExpression(answer, expected, options) })
	}
}
