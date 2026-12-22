import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { asExpression } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// ax(bx^2+cx+d) = abx^3+acx^2+adx.

// Metadata.
const metadata = {
	skill: 'expandBrackets',
	...createStepExerciseMetadata([undefined, 'simplifyNumberProduct', 'rewritePower']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd']
function generateParameters() {
	return {
		x: sample(variableSet),
		a: randomInteger(2, 8),
		b: randomInteger(-8, 8, { exclude: [0] }),
		c: randomInteger(-8, 8, { exclude: [0] }),
		d: randomInteger(-8, 8, { exclude: [0] }),
		descending: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const factor = asExpression('a*x').substitute(variables).removeTrivial()
	const sum = asExpression(parameters.descending ? 'b*x^2+c*x+d' : 'd+c*x+b*x^2').substitute(variables).removeTrivial()
	const expression = factor.multiply(sum).removeTrivial()
	const expanded = expression.flatten(['expandProductsOfSums', 'expandMinusSums'])
	const numbersMerged = expanded.flatten(['combineNumbersInProducts', 'combineMinusSignsInProducts', 'removeDoubleNegatives'])
	const ans = numbersMerged.flatten(['combineLikeFactors', 'combineNumbersInSums'])
	return { ...parameters, variables, factor, sum, expression, expanded, numbersMerged, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
