import type { Expression } from '@step-wise/cas'
import type { FieldGrader } from '@step-wise/grading'
import { expressionRequirements as requirements, gradeExpression } from '@step-wise/mathematics-grading'

export function getSimplifiedFractionGrader(original: Expression): FieldGrader<Expression> {
	return (answer, expected) => gradeExpression(answer, expected, { original, requirements: [requirements.simplifiedFractionNumbers, requirements.simplifiedFractionFactors, requirements.simplifiedExpression] })
}
