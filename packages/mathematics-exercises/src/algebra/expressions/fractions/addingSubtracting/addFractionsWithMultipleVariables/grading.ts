import { type Expression, expressionComparisons, expressionChecks, serializeExpression } from '@step-wise/cas'
import { type GradingData, gradeFields } from '@step-wise/grading'
import { type GradingDiagnostic, diagnoseExpression, gradeExpression } from '@step-wise/mathematics-grading'

const { areEqualExceptOrder, areEquivalent, areIntegerMultiples, areConstantMultiples } = expressionComparisons
type Solution = { expression: Expression, leftAns: Expression, rightAns: Expression, ans: Expression }

const diagnoseDenominator: GradingDiagnostic<Expression> = (answer, expected) => {
	if (areEquivalent(answer, expected)) return { code: 'denominatorEquivalent' }
	if (areIntegerMultiples(answer, expected)) return { code: 'denominatorNotSmallestMultiple' }
	if (areConstantMultiples(answer, expected)) return { code: 'denominatorWrongFactor' }
	const missingVariable = expected.collectVariables().find(variable => !answer.dependsOn(variable))
	if (missingVariable) return { code: 'denominatorMissingDependency', data: { variable: serializeExpression(missingVariable) } }
	return diagnoseExpression(answer, expected)
}

const diagnoseRewrittenFraction: GradingDiagnostic<Expression> = (answer, expected) => {
	const fraction = answer.flatten()
	if (!fraction.isFractionLike()) return { code: 'noFraction' }
	if (!areEqualExceptOrder(fraction.denominator, expected.denominator)) return { code: 'wrongDenominator', data: { denominator: serializeExpression(expected.denominator) } }
	if (!areEquivalent(fraction.numerator, expected.numerator)) return { code: 'wrongNumerator' }
	if (expressionChecks.hasFractionWithinFraction(answer)) return { code: 'hasFractionWithinFraction' }
	if (!areEqualExceptOrder(fraction.numerator, expected.numerator)) return { code: 'nonSimplifiedNumerator' }
	return diagnoseExpression(answer, expected)
}

const diagnoseMergedFraction: GradingDiagnostic<Expression> = (answer, expected) => {
	const fraction = answer.flatten()
	if (!fraction.isFractionLike()) return { code: 'noFraction' }
	if (areEquivalent(answer, expected)) return { code: 'ansEquivalent' }
	if (areEqualExceptOrder(fraction.denominator, expected.denominator)) return { code: 'denominatorCorrect' }
	return diagnoseExpression(answer, expected)
}

const diagnoseSimplifiedFraction: GradingDiagnostic<Expression> = (answer, expected) => {
	if (!answer.flatten().isFractionLike() && expected.isFractionLike()) return { code: 'noFraction' }
	if (expressionChecks.hasFractionWithinFraction(answer)) return { code: 'hasFractionWithinFraction' }
	if (areEquivalent(answer, expected)) return { code: 'correctFraction' }
	return diagnoseExpression(answer, expected)
}

const diagnoseSplitSum: GradingDiagnostic<Expression> = (answer, expected) => {
	const diagnosis = diagnoseExpression(answer, expected)
	if (diagnosis.code === 'unsimplifiedSumTerm' && diagnosis.data?.index === 0) return { code: 'nonSimplifiedFirstTerm' }
	if (diagnosis.code === 'unsimplifiedSumTerm' && diagnosis.data?.index === 1) return { code: 'nonSimplifiedSecondTerm' }
	return diagnosis
}

export function gradeMergeInput(data: GradingData<Solution & { denominator: Expression }>, step: number, substep?: number) {
	const { expression: original } = data.solution!
	const fractionGrader = (answer: Expression, expected: Expression) => gradeExpression(answer, expected, { original, comparison: areEqualExceptOrder, diagnostics: [diagnoseRewrittenFraction] })
	switch (step) {
		case 1: return gradeFields(data, { denominator: (answer, expected) => gradeExpression(answer, expected, { original, comparison: areEqualExceptOrder, diagnostics: [diagnoseDenominator] }) })
		case 2: return gradeFields(data, substep === 1 ? { leftAns: fractionGrader } : { rightAns: fractionGrader })
		default: return gradeFields(data, { ans: (answer, expected) => gradeExpression(answer, expected, { original, comparison: areEqualExceptOrder, diagnostics: [diagnoseMergedFraction] }) })
	}
}

export function gradeSplitInput(data: GradingData<Solution & { split: Expression }>, step: number, substep?: number) {
	const { expression: original } = data.solution!
	const fractionGrader = (answer: Expression, expected: Expression) => gradeExpression(answer, expected, { original, comparison: areEqualExceptOrder, diagnostics: [diagnoseSimplifiedFraction] })
	switch (step) {
		case 1: return gradeFields(data, { split: (answer, expected) => gradeExpression(answer, expected, { original, comparison: areEqualExceptOrder }) })
		case 2: return gradeFields(data, substep === 1 ? { leftAns: fractionGrader } : { rightAns: fractionGrader })
		default: return gradeFields(data, { ans: (answer, expected) => gradeExpression(answer, expected, { original, comparison: areEqualExceptOrder, diagnostics: [diagnoseSplitSum] }) })
	}
}
