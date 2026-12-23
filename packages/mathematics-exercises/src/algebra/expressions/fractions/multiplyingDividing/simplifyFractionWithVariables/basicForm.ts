import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { and } from '@step-wise/skill-setup'
import { asExpression } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// (a*x^c)/(b*x^d*(x+f)).

// Metadata.
const metadata = {
	skill: 'simplifyFractionWithVariables',
	...createStepExerciseMetadata(['simplifyFraction', and('rewritePower', 'cancelFractionFactors')]),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd', 'f']
function generateParameters() {
	const b = randomInteger(2, 6)
	const a = b * randomInteger(2, 6)
	const d = randomInteger(1, 3)
	const c = d + randomInteger(1, 3)
	return {
		x: sample(variableSet),
		a, b, c, d,
		f: randomInteger(-6, 6, { exclude: [0] }),
		switch: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const baseExpression = asExpression('(a*x^c)/(b*x^d*(x+f))').substitute(variables).removeTrivial()
	const expression = parameters.switch ? baseExpression.invert() : baseExpression.self()
	const baseNumericPartOriginal = asExpression('a/b').substitute(variables).removeTrivial()
	const numericPartOriginal = parameters.switch ? baseNumericPartOriginal.invert() : baseNumericPartOriginal.self()
	const numericPart = numericPartOriginal.combine()
	const numericSimplified = expression.removeTrivial(['combineNumbersInProducts', 'combineNumbersInFractions'])
	const ans = expression.combine()
	return { ...parameters, variables, expression, numericPartOriginal, numericPart, numericSimplified, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
