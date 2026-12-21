import { type Equation, type EquationEqualityOptionsInput, equationComparisons } from '@step-wise/cas'
import type { FieldGradeReport } from '@step-wise/input-exercises'

import { type MathematicsGradingOptions, gradeMathematicsValue } from '../grading/index.ts'

import { diagnoseEquation, diagnoseEquationComparison } from './diagnostics/index.ts'

export type EquationGradingOptions = Omit<MathematicsGradingOptions<Equation>, 'comparison'> & {
	comparison?: MathematicsGradingOptions<Equation>['comparison'] | EquationEqualityOptionsInput
}

// Select the comparison explicitly while allowing the usual equation-side diagnostics.
export function gradeEquation(answer: Equation, expected: Equation, { comparison, ...options }: EquationGradingOptions = {}): FieldGradeReport {
	// Apply default comparison and diagnostics options.
	const compare = typeof comparison === 'function' ? comparison : comparison ? (input: Equation, solution: Equation) => solution.equals(input, comparison) : equationComparisons.areEquivalent
	const allowSideSwitch = comparison !== equationComparisons.areExactlyEqual && comparison !== equationComparisons.areEqualExceptOrder && comparison !== equationComparisons.haveEquivalentSides
	const diagnose = typeof comparison === 'object'
		? (input: Equation, solution: Equation) => diagnoseEquationComparison(input, solution, comparison)
		: (input: Equation, solution: Equation) => diagnoseEquation(input, solution, allowSideSwitch, compare === equationComparisons.areEquivalent ? false : undefined)

	// Run the grading in the standard way.
	return gradeMathematicsValue(answer, expected, { ...options, comparison: compare, diagnostics: options.diagnostics ?? [diagnose] })
}
