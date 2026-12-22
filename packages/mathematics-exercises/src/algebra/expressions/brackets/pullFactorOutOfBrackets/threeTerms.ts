import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { type Expression, asExpression } from '@step-wise/cas'
import type { StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// abx^3 + acx^2 + adx = ax(bx^2 + cx + d).
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd']

// Metadata.
const metadata = {
	skill: 'pullFactorOutOfBrackets',
	...createStepExerciseMetadata([undefined, 'addLikeFractionsWithVariables', 'simplifyFractionWithVariables', 'expandBrackets']),
} satisfies StepExerciseMetadata

// Parameters.
type ExerciseParameters = { x: string, a: number, b: number, c: number, d: number, descending: boolean }
function generateParameters() {
	const b = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	return {
		x: sample(variableSet),
		a: randomInteger(b < 0 ? 2 : -8, 8, { exclude: [-1, 0, 1] }),
		b,
		c: randomInteger(-8, 8, { exclude: [-1, 0, 1, -b, b] }),
		d: randomInteger(-8, 8, { exclude: [-1, 0, 1, -b, b] }),
		descending: randomBoolean(),
	}
}

// Solution.
type ExerciseSolution = ExerciseParameters & {
	variables: Record<string, Expression>
	factor: Expression
	sum: Expression
	expression: Expression
	startingForm: Expression
	splitUp: Expression
	ans: Expression
	check: Expression
}
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters }: CallbackData['getSolution']): ExerciseSolution {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const factor = asExpression('a*x').substitute(variables).removeTrivial()
	const sum = asExpression(parameters.descending ? 'b*x^2+c*x+d' : 'd+c*x+b*x^2').substitute(variables).removeTrivial()
	const ans = factor.multiply(sum).combine()
	const expression = ans.combine(['expandProductsOfSums'])
	const startingForm = factor.multiply(expression.divide(factor)).flatten()
	const splitUp = factor.multiply(expression.divide(factor).removeTrivial(['splitFractions'])).flatten()
	const check = expression
	return { ...parameters, variables, factor, sum, expression, startingForm, splitUp, ans, check }
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
