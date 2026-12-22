import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { asExpression } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// With a negative: ax(b-cx^n) = abx-acx^(n+1).

// Metadata.
const metadata = {
	skill: 'expandBrackets',
	...createStepExerciseMetadata([undefined, 'simplifyNumberProduct', 'rewritePower']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'n']
function generateParameters() {
	return {
		x: sample(variableSet),
		a: randomInteger(-8, -2),
		b: randomInteger(2, 8),
		c: randomInteger(2, 8),
		n: randomInteger(1, 3),
		xFirst: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const factor = asExpression('ax').substitute(variables).removeTrivial()
	const sum = asExpression(parameters.xFirst ? 'b-c*x^n' : 'c*x^n-b').substitute(variables).removeTrivial()
	const expression = factor.multiply(sum).removeTrivial()
	const expanded = expression.flatten(['expandProductsOfSums', 'expandMinusSums'])
	const numbersMerged = expanded.flatten(['combineNumbersInProducts', 'combineMinusSignsInProducts', 'removeDoubleNegatives'])
	const ans = numbersMerged.flatten(['combineLikeFactors', 'combineNumbersInSums'])
	return { ...parameters, variables, factor, sum, expression, expanded, numbersMerged, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
