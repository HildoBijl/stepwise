import { sample, randomInteger } from '@step-wise/js-utils'
import { type Expression, asExpression } from '@step-wise/cas'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import type { StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// ax^b*(cx)^d = ac^d*x^(b+d).
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd']

// Metadata.
const metadata = {
	skill: 'simplifyProductOfPowers',
	...createStepExerciseMetadata(['rewritePower', 'simplifyNumberProduct', 'rewritePower']),
} satisfies StepExerciseMetadata

// Parameters.
type ExerciseParameters = { x: string, a: number, b: number, c: number, d: number }
function generateParameters({ example }: GenerateExerciseParametersInput) {
	const c = randomInteger(example ? 2 : -6, 6, { exclude: [-1, 0, 1] })
	return {
		x: sample(variableSet),
		a: randomInteger(example ? 2 : -8, 8, { exclude: [-1, 0, 1] }),
		b: randomInteger(2, 6),
		c,
		d: randomInteger(2, Math.abs(c) >= 5 ? 3 : 4),
	}
}

// Solution.
type ExerciseSolution = ExerciseParameters & {
	variables: Record<string, Expression>
	expression: Expression
	bracketsExpanded: Expression
	numbersSimplified: Expression
	powersMerged: Expression
	ans: Expression
}
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters }: CallbackData['getSolution']): ExerciseSolution {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const expression = asExpression('a*x^b*(c*x)^d').substitute(variables).removeTrivial()
	const bracketsExpanded = expression.removeTrivial(['expandPowersOfProducts', 'combineMinusSignsInPowers'])
	const numbersSimplified = bracketsExpanded.removeTrivial(['combineNumbersInProducts', 'evaluateNumericPowers'])
	const powersMerged = numbersSimplified.removeTrivial(['combineLikeFactors'])
	const ans = powersMerged.combine()
	return { ...parameters, variables, expression, bracketsExpanded, numbersSimplified, powersMerged, ans }
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
