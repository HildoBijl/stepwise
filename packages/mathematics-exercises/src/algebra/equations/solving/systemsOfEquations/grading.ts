import { type Equation, type Expression } from '@step-wise/cas'
import { type FieldGrader, type GradingData, gradeFields } from '@step-wise/grading'
import { diagnoseExpression, expressionRequirements, gradeEquation, gradeExpression } from '@step-wise/mathematics-grading'

import { diagnoseRemainingVariable, gradeSimplifiedAnswer } from '../grading.ts'

type Solution = { variables: { x: Expression, y: Expression }, eq1Solution: Expression, eq2Substituted: Equation, x: Expression, y: Expression }

function gradeSystem(data: GradingData<Solution>, step: number, grade: FieldGrader<Expression>) {
	switch (step) {
		case 1: return gradeFields(data, { eq1Solution: gradeExpression })
		case 2: return gradeFields(data, { eq2Substituted: gradeEquation })
		case 3: return gradeFields(data, { y: grade })
		case 4: return gradeFields(data, { x: grade })
		default: return gradeFields(data, { x: grade, y: grade })
	}
}

export function gradeNumericSystem(data: GradingData<Solution>, step: number) {
	return gradeSystem(data, step, gradeSimplifiedAnswer)
}

export function gradeSymbolicSystem(data: GradingData<Solution>, step: number) {
	const { x, y } = data.solution!.variables
	return gradeSystem(data, step, (answer, expected) => gradeExpression(answer, expected, {
		requirements: [expressionRequirements.noNestedFractions],
		diagnostics: [diagnoseRemainingVariable(x), diagnoseRemainingVariable(y), diagnoseExpression],
	}))
}
