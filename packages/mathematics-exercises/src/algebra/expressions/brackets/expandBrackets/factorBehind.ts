import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { type Expression, asExpression } from '@step-wise/cas'
import type { StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// (bx+c)*ax^n = bx^(n+1) + cax^n.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'n']

// Metadata.
const metadata = {
	skill: 'expandBrackets',
	...createStepExerciseMetadata([undefined, 'simplifyNumberProduct', 'rewritePower']),
} satisfies StepExerciseMetadata

// Parameters.
type ExerciseParameters = { x: string, a: number, b: number, c: number, n: number, xFirst: boolean }
function generateParameters() {
	return {
		x: sample(variableSet),
		a: randomInteger(2, 8),
		b: randomInteger(2, 8),
		c: randomInteger(-8, 8, { exclude: [0] }),
		n: randomInteger(1, 3),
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
	const factor = asExpression('a*x^n').substitute(variables).removeTrivial()
	const sum = asExpression(parameters.xFirst ? 'b*x+c' : 'c+b*x').substitute(variables).removeTrivial()
	const expression = sum.multiply(factor).removeTrivial()
	const expanded = expression.flatten(['expandProductsOfSums', 'expandMinusSums'])
	const numbersMerged = expanded.flatten(['combineNumbersInProducts', 'combineMinusSignsInProducts', 'removeDoubleNegatives'])
	const ans = numbersMerged.flatten(['combineLikeFactors', 'combineNumbersInSums'])
	return { ...parameters, variables, factor, sum, expression, expanded, numbersMerged, ans }
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
