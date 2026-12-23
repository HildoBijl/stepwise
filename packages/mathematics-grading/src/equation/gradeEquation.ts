import { type Equation, type EquationEqualityOptionsInput, equationComparisons } from '@step-wise/cas'
import type { FieldGradeReport } from '@step-wise/grading'

import { type MathematicsGradingOptions, gradeMathematicsValue } from '../grading/index.ts'

import { diagnoseEquation, diagnoseEquationComparison } from './diagnostics/index.ts'
import { equationRequirements } from './requirements/index.ts'

export type EquationGradingOptions = Omit<MathematicsGradingOptions<Equation>, 'comparison' | 'originalCheck'> & {
	comparison?: MathematicsGradingOptions<Equation>['comparison'] | EquationEqualityOptionsInput
	original?: Equation
}

// Select the comparison explicitly while allowing the usual equation-side diagnostics.
export function gradeEquation(answer: Equation, expected: Equation, { comparison, original, ...options }: EquationGradingOptions = {}): FieldGradeReport {
	// Apply default comparison and diagnostics options.
	const compare = typeof comparison === 'function' ? comparison : comparison ? (input: Equation, solution: Equation) => solution.equals(input, comparison) : equationComparisons.areEquivalent
	const allowSideSwitch = comparison !== equationComparisons.areExactlyEqual && comparison !== equationComparisons.areEqualExceptOrder && comparison !== equationComparisons.haveEquivalentSides
	const diagnose = typeof comparison === 'object'
		? (input: Equation, solution: Equation) => diagnoseEquationComparison(input, solution, comparison)
		: (input: Equation, solution: Equation) => diagnoseEquation(input, solution, allowSideSwitch, compare === equationComparisons.areEquivalent ? false : undefined)
	const originalCheck = original && equationRequirements.changedFrom(original, (input, start) => equationComparisons.areEqualExceptOrder(input.flatten(), start.flatten()))

	// Run the grading in the standard way.
	return gradeMathematicsValue(answer, expected, { ...options, comparison: compare, diagnostics: options.diagnostics ?? [diagnose], originalCheck })
}
