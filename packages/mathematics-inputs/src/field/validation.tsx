import type { Equation, Expression } from '@step-wise/cas'
import type { FieldValidationResult } from '@step-wise/form'
import { Translation } from '@step-wise/i18n'
import { M } from '@step-wise/math-display'

import { expressionMessages } from '../translationScopes.ts'

// Restrict a mathematical input to the variables available in the exercise.
export function validateWithVariables(allowedVariables: readonly Expression[]): (data: { domainValue: Expression | Equation }) => FieldValidationResult {
	return ({ domainValue }) => {
		const invalidVariable = domainValue.collectVariables().find(variable => !allowedVariables.some(allowed => allowed.equalStructure(variable)))
		if (invalidVariable) return { valid: false, feedback: <Translation {...expressionMessages} id="unknownVariable">Unknown variable <M>{invalidVariable}</M>.</Translation> }
		return { valid: true }
	}
}
