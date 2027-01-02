import { sample, randomNumber, randomBoolean, randomInteger } from '@step-wise/js-utils'
import { asExpression, asEquation } from '@step-wise/cas'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { gradeNumericExpression, gradeTriangleEquation, gradeTriangleAnswers } from '../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateTriangle',
	...createStepExerciseMetadata([undefined, undefined, undefined, 'solveQuadraticEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
function generateParameters() {
	return {
		α: asExpression(randomInteger(5, 24, { exclude: [18] }) * 5), // Ensure there is no 90 degree angle.
		a: asExpression(sample(variableSet)),
		b: asExpression(randomInteger(2, 12)),
		c: asExpression(randomInteger(2, 12)),
		rotation: randomNumber(0, 2 * Math.PI),
		reflection: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	let { α, a, b, c } = parameters
	const variables = { α, a, b, c }

	// Define solution method data.
	const rule = 1 // Use the cosine rule.
	const equationRaw = asEquation('a^2 = b^2 + c^2 - 2*b*c*cos(α)', undefined, { angleUnit: 'degrees' }).substitute(variables)
	const equation = equationRaw.combine()
	const numSolutions = 1

	// Determine the remaining side a.
	const aRaw = equation.right.sqrt()
	a = aRaw.combine()
	return { ...parameters, variables, rule, equationRaw, equation, numSolutions, aRaw, a }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { rule: gradeMultipleChoice })
		case 2: return gradeFields(data, { equation: (answer, expected) => gradeTriangleEquation(answer, expected, data.solution!.rule) })
		case 3: return gradeFields(data, { numSolutions: gradeMultipleChoice })
		case 4: return gradeFields(data, { a: gradeNumericExpression })
		default: return gradeTriangleAnswers(data, 'a', [data.solution!.a], true)
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
