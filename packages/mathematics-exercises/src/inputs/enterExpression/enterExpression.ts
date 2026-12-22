import { sample, randomInteger } from '@step-wise/js-utils'
import { asExpression, expressionComparisons } from '@step-wise/cas'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeExpression } from '@step-wise/mathematics-grading'

import { buildMonoExercise } from '#mathematicsExerciseBuilding'
import { selectRandomVariables } from '#generationTools'

// Metadata.
const metadata = { skill: 'enterExpression' } satisfies MonoExerciseMetadata

// Parameters.
const availableVariableSets = [
	['a', 'b', 'c'],
	['x', 'y', 'z'],
	['p', 'q', 'r'],
] as const
const usedVariables = ['x', 'y']

function generateParameters() {
	const variableSet = sample(availableVariableSets)
	const variables = selectRandomVariables(variableSet, usedVariables)
	return {
		expression: sample([
			asExpression(`(${randomInteger(-12, 12, { exclude: [0] })}-x)/(y+${randomInteger(-12, 12, { exclude: [0] })})`),
			asExpression(`${randomInteger(-12, 12, { exclude: [0] })}${variables.x}_${randomInteger(1, 3)}^${randomInteger(2, 4)} + ${randomInteger(-12, 12, { exclude: [0] })}${variables.y}_${randomInteger(2, 4)}^${randomInteger(1, 3)}`),
			asExpression(`${randomInteger(-12, 12, { exclude: [0] })}*hat(${variables.x})_${randomInteger(1, 3)} + ${randomInteger(-12, 12, { exclude: [0] })}*dot(${variables.y})^${randomInteger(2, 4)}`),
			asExpression(`(${randomInteger(-12, 12, { exclude: [0] })}-x)^(y/${randomInteger(2, 6)})`),
			asExpression(`${sample(['sin', 'cos', 'tan'])}(${randomInteger(-4, 4, { exclude: [0, 1] })}*${sample(['asin', 'acos', 'atan'])}(x/y))`),
			asExpression(`root[x](${randomInteger(-12, 12, { exclude: [0] })}+y)`),
			asExpression(`log[x](${randomInteger(-12, 12, { exclude: [0] })}y)`),
		]).combine().substitute(variables),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { expression } }: GetSolutionData<ExerciseParameters>) {
	return { ans: expression }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradeExpression(answer, expected, {
			comparison: (input, solution) => expressionComparisons.areExactlyEqual(input.flatten(), solution.flatten()),
		}),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
