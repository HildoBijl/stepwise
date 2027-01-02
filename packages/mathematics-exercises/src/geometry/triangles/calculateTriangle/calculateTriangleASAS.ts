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
	...createStepExerciseMetadata(['determine2DAngles', undefined, undefined, undefined, 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
function generateParameters() {
	for (let attempt = 0; attempt < 100; attempt++) {
		const α = randomInteger(5, 12) * 5
		const β = randomInteger(5, 24, { exclude: [18, 18 - α / 5] }) * 5 // Ensure there is no 90 degree angle.
		if (α + β > 155) continue
		return { α: asExpression(α), β: asExpression(β), a: asExpression(sample(variableSet)), c: asExpression(randomInteger(2, 12)), rotation: randomNumber(0, 2 * Math.PI), reflection: randomBoolean() }
	}
	throw new Error('Failed to generate valid angle-side-angle triangle parameters after 100 attempts.')
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	let { α, β, a, c } = parameters
	const variables = { α, β, a, c }

	// Determine gamma.
	const γRaw = asExpression('180-α-β', undefined, { angleUnit: 'degrees' }).substitute(variables)
	const γ = γRaw.combine()
	const allVariables = { ...variables, γ }

	// Define solution method data.
	const rule = 0 // Use the sine rule.
	const equation = asEquation('a/sin(α)=c/sin(γ)', undefined, { angleUnit: 'degrees' }).substitute(allVariables)
	const numSolutions = 1

	// Determine a and b.
	const aRaw = asExpression('c*sin(α)/sin(γ)', undefined, { angleUnit: 'degrees' }).substitute(allVariables)
	a = aRaw.combine()
	const bRaw = asExpression('c*sin(β)/sin(γ)', undefined, { angleUnit: 'degrees' }).substitute(allVariables)
	const b = bRaw.combine()
	return { ...parameters, variables: allVariables, γRaw, γ, rule, numSolutions, equation, aRaw, a, bRaw, b }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { γ: gradeNumericExpression })
		case 2: return gradeFields(data, { rule: gradeMultipleChoice })
		case 3: return gradeFields(data, { equation: (answer, expected) => gradeTriangleEquation(answer, expected, data.solution!.rule) })
		case 4: return gradeFields(data, { numSolutions: gradeMultipleChoice })
		case 5: return gradeFields(data, { a: gradeNumericExpression })
		default: return gradeTriangleAnswers(data, 'a', [data.solution!.a], true)
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
