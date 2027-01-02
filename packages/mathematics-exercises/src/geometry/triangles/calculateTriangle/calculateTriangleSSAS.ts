import { epsilon, degreesToRadians, sample, randomNumber, randomBoolean, randomInteger } from '@step-wise/js-utils'
import { asExpression, asEquation } from '@step-wise/cas'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { gradeTriangleEquation, gradeTriangleAnswers } from '../../grading.ts'

// Metadata.
const metadata = {
	skill: 'calculateTriangle',
	...createStepExerciseMetadata([undefined, undefined, undefined, 'solveQuadraticEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
function generateParameters() {
	for (let attempt = 0; attempt < 100; attempt++) {
		const α = randomInteger(5, 17) * 5
		const c = randomInteger(6, 12)
		const a = randomInteger(2, c - 1)
		if (a <= c * Math.sin(degreesToRadians(α)) + epsilon) continue
		return { α: asExpression(α), a: asExpression(a), b: asExpression(sample(variableSet)), c: asExpression(c), rotation: randomNumber(0, 2 * Math.PI), reflection: randomBoolean() }
	}
	throw new Error('Failed to generate valid side-side-angle triangle parameters after 100 attempts.')
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { α, a, b, c } = parameters
	const variables = { α, a, b, c }

	// Define solution method data.
	const rule = 1 // Use the cosine rule.
	const equationRaw = asEquation('a^2 = b^2 + c^2 - 2*c*b*cos(α)', undefined, { angleUnit: 'degrees' }).substitute(variables)
	const equation = equationRaw.combine()
	const equationInStandardForm = equation.mapSides(side => side.subtract(equation.left)).switchSides().combine()
	const numSolutions = 2

	// Determine the solution.
	const b1Raw = asExpression('c*cos(α) + sqrt((c*cos(α))^2 - (c^2-a^2))', undefined, { angleUnit: 'degrees' }).substitute(variables)
	const b1 = b1Raw.combine()
	const b2Raw = asExpression('c*cos(α) - sqrt((c*cos(α))^2 - (c^2-a^2))', undefined, { angleUnit: 'degrees' }).substitute(variables)
	const b2 = b2Raw.combine()
	return { ...parameters, variables, rule, equationRaw, equation, equationInStandardForm, numSolutions, b1Raw, b1, b2Raw, b2 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { rule: gradeMultipleChoice })
		case 2: return gradeFields(data, { equation: (answer, expected) => gradeTriangleEquation(answer, expected, data.solution!.rule) })
		case 3: return gradeFields(data, { numSolutions: gradeMultipleChoice })
		case 4: return gradeTriangleAnswers(data, 'b', [data.solution!.b1, data.solution!.b2], false)
		default: return gradeTriangleAnswers(data, 'b', [data.solution!.b1, data.solution!.b2], true)
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
