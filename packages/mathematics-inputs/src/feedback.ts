import { getExpressionFeedback } from './ExpressionInput/index.ts'
import { getEquationFeedback } from './EquationInput/index.ts'

export const mathematicsFeedbackTypes = {
	Expression: getExpressionFeedback,
	Equation: getEquationFeedback,
}
