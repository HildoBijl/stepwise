import { type Expression, expressionComparisons } from '@step-wise/cas'
import { type FieldGradeReport, type GradingData, type GradingResult, gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import { gradeExpression, expressionDiagnostics } from '@step-wise/mathematics-grading'

const { areEquivalent, areConstantMultiples } = expressionComparisons

// Check the derivative against the original function and diagnose errors in the unsimplified rule.
export function gradeDerivative(answer: Expression, expected: Expression, original: Expression, raw = expected): FieldGradeReport {
	return gradeExpression(answer, expected, {
		original,
		diagnostics: [(input) => expressionDiagnostics.structure(input, raw) ?? { code: 'incorrectDerivative' }],
	})
}

// A missing constant factor is a common error when differentiating.
export function gradeDerivativePart(answer: Expression, expected: Expression): FieldGradeReport {
	return gradeExpression(answer, expected, {
		diagnostics: [(input, solution) => areConstantMultiples(input, solution) ? { code: 'constantMultiple' } : { code: 'incorrectDerivativePart' }],
	})
}

// For a product or quotient, constants may be distributed differently between the two functions.
export function gradeFunctionSplit(input: { f?: Expression, g?: Expression }, solution: { f: Expression, g: Expression, h: Expression }, operation: 'product' | 'quotient'): GradingResult {
	const { f, g } = input
	const matchesF = !!f && (areConstantMultiples(f, solution.f) || (operation === 'product' && areConstantMultiples(f, solution.g)))
	const matchesG = !!g && (areConstantMultiples(g, solution.g) || (operation === 'product' && areConstantMultiples(g, solution.f)))
	const matchesCombined = !!f && !!g && (areEquivalent(operation === 'product' ? f.multiply(g) : f.divide(g), solution.h)
		|| haveMatchingMultipliers(f, g, solution.f, solution.g, operation)
		|| (operation === 'product' && haveMatchingMultipliers(f, g, solution.g, solution.f, operation)))
	const correct = matchesF && matchesG && matchesCombined
	if (correct) return { correct, report: { f: { correct: true }, g: { correct: true } } }
	const note = matchesCombined ? 'splitTooComplex' : matchesF && matchesG ? 'splitMismatch' : 'incorrectSplitFunction'
	return {
		correct,
		report: {
			f: !matchesCombined && matchesF && !matchesG ? { correct: true } : { correct: false, note: { code: note } },
			g: !matchesCombined && matchesG && !matchesF ? { correct: true } : { correct: false, note: { code: note } },
		},
	}
}

// Comparing the constant ratios also covers exponential factors where normalizing the full product or quotient obscures a common multiplier.
function haveMatchingMultipliers(f: Expression, g: Expression, expectedF: Expression, expectedG: Expression, operation: 'product' | 'quotient'): boolean {
	const fMultiplier = f.divide(expectedF).normalize()
	const gMultiplier = g.divide(expectedG).normalize()
	if (!fMultiplier.isNumeric() || !gMultiplier.isNumeric() || fMultiplier.isZero() || gMultiplier.isZero()) return false
	return operation === 'product' ? areEquivalent(fMultiplier.multiply(gMultiplier), 1) : areEquivalent(fMultiplier, gMultiplier)
}

// The combined-rule exercises share the two derivative substeps and the final derivative.
type CombinedRuleSolution = { h: Expression, derivativeRaw: Expression, derivative: Expression, fDerivative: Expression, gDerivative: Expression }

function gradeDerivativeFields(data: GradingData<CombinedRuleSolution>, substep?: number): GradingResult {
	switch (substep) {
		case 1: return gradeFields(data, { fDerivative: gradeDerivativePart })
		case 2: return gradeFields(data, { gDerivative: gradeDerivativePart })
		default: return gradeFields(data, { derivative: (answer, expected) => gradeDerivative(answer, expected, data.solution!.h, data.solution!.derivativeRaw) })
	}
}

export function gradeCombinedRule(data: GradingData<CombinedRuleSolution>, step: number, substep?: number): GradingResult {
	return gradeDerivativeFields(data, step === 1 ? substep : undefined)
}

// Advanced exercises additionally ask students to identify the rule and its operands.
type AdvancedDerivativeSolution = CombinedRuleSolution & { method: number, f: Expression, g: Expression }

export function gradeAdvancedDerivative(data: GradingData<AdvancedDerivativeSolution>, step: number, substep?: number): GradingResult {
	switch (step) {
		case 1: return gradeFields(data, { method: gradeMultipleChoice })
		case 2: return gradeFields(data, { f: gradeDerivativePart, g: gradeDerivativePart })
		default: return gradeDerivativeFields(data, step === 3 ? substep : undefined)
	}
}
