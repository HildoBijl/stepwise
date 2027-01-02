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
	...createStepExerciseMetadata([undefined, undefined, undefined, undefined]),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['α', 'β', 'γ', 'δ']
const usedVariables = ['alpha', 'beta', 'gamma', 'delta'] as const
const constants = ['a'] as const
function generateParameters() {
	const limit = 30
	const twoAlpha = randomInteger(Math.ceil(limit / 4), Math.floor((90 - limit) / 4)) * 4 // This is the angle between the lines.
	const variables = selectRandomVariables(variableSet, usedVariables)
	return {
		alpha: variables.alpha,
		beta: variables.beta,
		gamma: variables.gamma,
		delta: variables.delta,
		a: 90 - twoAlpha / 2,
		rotation: randomNumber(0, 2 * Math.PI),
		reflection: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const { a } = parameters
	const alpha = 90
	const beta = 90 - a
	const gamma = beta
	const delta = 180 - 90 - gamma - beta
	return { ...parameters, variables, alpha, beta, gamma, delta }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { alpha: gradeInteger })
		case 2: return gradeFields(data, { beta: gradeInteger })
		case 3: return gradeFields(data, { gamma: gradeInteger })
		default: return gradeFields(data, { delta: gradeInteger })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
