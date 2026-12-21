import { type Expression, type ExpressionEqualityOptionsInput, expressionComparisons } from '@step-wise/cas'
import type { FieldGradeReport } from '@step-wise/input-exercises'

import { type MathematicsGradingOptions, gradeMathematicsValue } from '../grading/index.ts'

import { diagnoseExpression } from './diagnostics/index.ts'

export type ExpressionGradingOptions = Omit<MathematicsGradingOptions<Expression>, 'comparison'> & {
	comparison?: MathematicsGradingOptions<Expression>['comparison'] | ExpressionEqualityOptionsInput
}

// Equivalence is the default. Exercises can request stricter CAS comparisons or add explicit requirements.
export function gradeExpression(answer: Expression, expected: Expression, { comparison, ...options }: ExpressionGradingOptions = {}): FieldGradeReport {
	// Apply default comparison and diagnostics options.
	const compare = typeof comparison === 'function' ? comparison : comparison ? (input: Expression, solution: Expression) => solution.equals(input, comparison) : expressionComparisons.areEquivalent
	const diagnostics = options.diagnostics ?? [(input: Expression, solution: Expression) => diagnoseExpression(input, solution, compare === expressionComparisons.areEquivalent ? false : undefined)]

	// Run the grading in the standard way.
	return gradeMathematicsValue(answer, expected, { ...options, comparison: compare, diagnostics })
}
