import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { asExpression } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// (a*(x+c)^p)/(b*(x+c)^q/(x+d)^r).

// Metadata.
const metadata = {
	skill: 'simplifyFractionOfFractionsWithVariables',
	...createStepExerciseMetadata(['multiplyDivideFractions', 'simplifyFractionWithVariables']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd', 'p', 'q', 'r']
function generateParameters() {
	const factor = randomInteger(2, 6)
	const a = factor * randomInteger(2, 6)
	const b = factor * randomInteger(2, 6, { exclude: [a / factor] })
	const c = randomInteger(-4, 4)
	const d = randomInteger(-4, 4, { exclude: [c] })
	const p = randomInteger(2, 4)
	const q = p + randomInteger(1, 3)
	const r = randomInteger(2, 4)
	return {
		x: sample(variableSet),
		a, b, c, d, p, q, r,
		flip: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const baseExpression = asExpression('(a(x+c)^p)/(b(x+c)^q/(x+d)^r)').substitute(variables)
	const expression = (parameters.flip ? baseExpression.invert() : baseExpression.self()).removeTrivial()
	const singleFraction = expression.flatten(['combineProductFractions', 'flattenFractions'])
	const ans = expression.combine()
	return { ...parameters, variables, expression, singleFraction, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
