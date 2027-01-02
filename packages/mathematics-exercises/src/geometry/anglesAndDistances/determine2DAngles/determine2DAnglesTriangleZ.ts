import { randomNumber, randomBoolean, randomInteger } from '@step-wise/js-utils'
import { gradeFields } from '@step-wise/grading'
import { gradeInteger } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

// Metadata.
const metadata = {
	version: 2,
	skill: 'determine2DAngles',
	...createStepExerciseMetadata([undefined, undefined, undefined]),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['α', 'β', 'γ']
const usedVariables = ['alpha', 'beta', 'gamma'] as const
const constants = ['a', 'b', 'c'] as const
function generateParameters() {
	const limit = 30
	const alpha = randomInteger(limit / 5, 80 / 5) * 5 // This is the angle in the Z.
	const a = randomInteger(limit / 5, (180 - limit - alpha) / 5) * 5
	const variables = selectRandomVariables(variableSet, usedVariables)
	return {
		alpha: variables.alpha,
		beta: variables.beta,
		gamma: variables.gamma,
		a,
		b: 180 - alpha - a,
		c: randomInteger(limit / 5, (180 - limit - alpha) / 5) * 5,
		rotation: randomNumber(0, 2 * Math.PI),
		reflection: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const { a, b, c } = parameters
	const alpha = 180 - a - b
	const beta = alpha
	const gamma = 180 - c - beta
	return { ...parameters, variables, alpha, beta, gamma }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { alpha: gradeInteger })
		case 2: return gradeFields(data, { beta: gradeInteger })
		default: return gradeFields(data, { gamma: gradeInteger })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
