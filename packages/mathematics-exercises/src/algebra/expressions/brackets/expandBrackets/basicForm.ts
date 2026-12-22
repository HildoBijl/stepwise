import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { type Expression, asExpression } from '@step-wise/cas'
import type { StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// ax(bx+c) = abx^2 + acx.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c']

// Metadata.
const metadata = {
	skill: 'expandBrackets',
	...createStepExerciseMetadata([undefined, 'simplifyNumberProduct', 'rewritePower']),
} satisfies StepExerciseMetadata

// Parameters.
type ExerciseParameters = { x: string, a: number, b: number, c: number, xFirst: boolean }
function generateParameters() {
	return {
		x: sample(variableSet),
		a: randomInteger(2, 6),
		b: randomInteger(2, 6),
		c: randomInteger(2, 6),
		xFirst: randomBoolean(),
	}
}

// Solution.
type ExerciseSolution = ExerciseParameters & {
	variables: Record<string, Expression>
	factor: Expression
	sum: Expression
	expression: Expression
	expanded: Expression
	numbersMerged: Expression
	ans: Expression
}
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters }: CallbackData['getSolution']): ExerciseSolution {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const factor = asExpression('a*x').substitute(variables).removeTrivial()
	const sum = asExpression(parameters.xFirst ? 'b*x+c' : 'c+b*x').substitute(variables).removeTrivial()
	const expression = factor.multiply(sum).removeTrivial()
	const expanded = expression.flatten(['expandProductsOfSums', 'expandMinusSums'])
	const numbersMerged = expanded.flatten(['combineNumbersInProducts', 'combineMinusSignsInProducts', 'removeDoubleNegatives'])
	const ans = numbersMerged.flatten(['combineLikeFactors', 'combineNumbersInSums'])
	return { ...parameters, variables, factor, sum, expression, expanded, numbersMerged, ans }
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
