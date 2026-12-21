import { type Equation, type EquationEqualityOptionsInput, type EquationSideName, equationComparisons, equationSideNames, expressionComparisons, getOtherEquationSide } from '@step-wise/cas'
import type { GradingNote } from '@step-wise/input-exercises'

import { type ExpressionDiagnosticCode, diagnoseExpressionStructure } from '../../expression/index.ts'

import { type EquationSideDiagnosticCode, diagnoseEquationSides, diagnoseIncorrectEquationSide } from './sides.ts'
import { diagnoseEquationComparison } from './comparison.ts'

export type EquationDiagnosticCode = ExpressionDiagnosticCode | EquationSideDiagnosticCode | 'equivalentEquation' | 'nonEquivalentEquation' | 'unsimplifiedSide' | 'hasSum'

// Diagnostic for the structure of sides.
export function diagnoseEquationStructure(answer: Equation, expected: Equation) {
	for (const side of equationSideNames) {
		const issue = diagnoseSideStructure(answer, expected, side)
		if (issue) return issue
	}
}
function diagnoseSideStructure(answer: Equation, expected: Equation, side: EquationSideName, expectedSide = side): GradingNote<EquationDiagnosticCode> | undefined {
	const actual = answer[side]
	const target = expected[expectedSide]
	if (!target.isSum() && actual.isSum()) return { code: 'hasSum', data: { side } }
	const issue = diagnoseExpressionStructure(actual, target)
	return issue && { ...issue, data: { ...issue.data, side } }
}

// Diagnose an unsuccessful equation.
export function diagnoseEquation(answer: Equation, expected: Equation, allowSideSwitch = true, equivalent = equationComparisons.areEquivalent(answer, expected)): GradingNote<EquationDiagnosticCode> {
	// Check if sides were potentially switched.
	const sides = diagnoseEquationSides(answer, expected, allowSideSwitch)
	if (sides?.code === 'sidesSwitched' || sides?.code === 'oneSideSwitched') return sides

	// On equivalent equations, there's simplification issues. If the sides are equivalent (potentially switched) then give a hint about which side to simplify.
	if (equivalent) {
		const aligned = equationComparisons.haveEquivalentSides(answer, expected) ? expected : allowSideSwitch && equationComparisons.haveEquivalentSides(answer, expected.switchSides()) ? expected.switchSides() : undefined
		if (aligned) {
			for (const side of equationSideNames) {
				if (expressionComparisons.areEqualExceptOrder(answer[side], aligned[side])) continue
				const issue = diagnoseSideStructure(answer, aligned, side)
				if (issue?.code === 'unsimplifiedSumTerm' || issue?.code === 'unsimplifiedProductFactor') return issue
				return { code: 'unsimplifiedSide', data: { side } }
			}
		}
		return { code: 'equivalentEquation' }
	}

	// If one side is correct and the other is not, then try to give feedback on the structure of the incorrect side.
	if (sides?.code === 'oneSideCorrect') {
		const { side: correctSide, expectedSide } = sides.data
		return diagnoseSideStructure(answer, expected, getOtherEquationSide(correctSide), getOtherEquationSide(expectedSide)) ?? sides
	}

	// The equations are non-equivalent, for unknown reason.
	return { code: 'nonEquivalentEquation' }
}

// Export an object with various common equation diagnostics.
export const equationDiagnostics = {
	compare: diagnoseEquation,
	compareWithOptions: (options: EquationEqualityOptionsInput) => (answer: Equation, expected: Equation) => diagnoseEquationComparison(answer, expected, options),
	equivalence: (answer: Equation, expected: Equation) => ({ code: equationComparisons.areEquivalent(answer, expected) ? 'equivalentEquation' : 'nonEquivalentEquation' } as const),
	sides: diagnoseEquationSides,
	structure: diagnoseEquationStructure,
	incorrectSide: diagnoseIncorrectEquationSide,
}
