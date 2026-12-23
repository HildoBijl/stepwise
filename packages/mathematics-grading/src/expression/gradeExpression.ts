import { type Expression, type ExpressionEqualityOptionsInput, expressionComparisons } from '@step-wise/cas'
import type { FieldGradeReport } from '@step-wise/grading'

import { type MathematicsGradingOptions, gradeMathematicsValue } from '../grading/index.ts'

import { diagnoseExpression } from './diagnostics/index.ts'
import { changedFrom } from './requirements/rewriting.ts'

export type ExpressionGradingOptions = Omit<MathematicsGradingOptions<Expression>, 'comparison' | 'originalCheck'> & {
	comparison?: MathematicsGradingOptions<Expression>['comparison'] | ExpressionEqualityOptionsInput
	original?: Expression
}

// Equivalence is the default. Exercises can request stricter CAS comparisons or add explicit requirements.
export function gradeExpression(answer: Expression, expected: Expression, { comparison, original, ...options }: ExpressionGradingOptions = {}): FieldGradeReport {
	// Apply default comparison and diagnostics options.
	const compare = typeof comparison === 'function' ? comparison : comparison ? (input: Expression, solution: Expression) => solution.equals(input, comparison) : expressionComparisons.areEquivalent
	const diagnostics = options.diagnostics ?? [(input: Expression, solution: Expression) => diagnoseExpression(input, solution, compare === expressionComparisons.areEquivalent ? false : undefined)]
	const originalCheck = original && changedFrom(original, (input, start) => expressionComparisons.areEqualExceptOrder(input.flatten(), start.flatten()))

	// Run the grading in the standard way.
	return gradeMathematicsValue(answer, expected, { ...options, comparison: compare, diagnostics, originalCheck })
}
