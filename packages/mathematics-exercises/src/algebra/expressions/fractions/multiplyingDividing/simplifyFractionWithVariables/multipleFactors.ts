import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { gcd } from '@step-wise/math-tools'
import { and } from '@step-wise/skill-setup'
import { asExpression } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// (a*(x+c)^p*(x+e)*(x+d))/(b*(x+d)^p*(x+c)).

// Metadata.
const metadata = {
	skill: 'simplifyFractionWithVariables',
	...createStepExerciseMetadata(['simplifyFraction', and('rewritePower', 'cancelFractionFactors')]),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd', 'e', 'p', 'q']
function generateParameters() {
	const factor = randomInteger(2, 8)
	const a = factor * randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	const b = factor * randomInteger(-8, 8, { exclude: [-1, 0, 1, a / factor, -a / factor] })
	const c = randomInteger(-4, 4)
	const d = randomInteger(-4, 4, { exclude: [c] })
	const e = randomInteger(-4, 4, { exclude: [c, d] })
	const p = randomInteger(2, 4)
	const q = randomInteger(2, 4)
	return {
		x: sample(variableSet),
		a, b, c, d, e,
		p, q,
		switch: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const baseExpression = asExpression('(a*(x+c)^p*(x+e)*(x+d))/(b*(x+d)^p*(x+c))', { interpretEAsConstant: false }).substitute(variables).removeTrivial()
	const expression = parameters.switch ? baseExpression.invert() : baseExpression.self()
	const factor1 = asExpression('x+c').substitute(variables).removeTrivial()
	const factor2 = asExpression('x+d').substitute(variables).removeTrivial()
	const baseNumericPartOriginal = asExpression('a/b').substitute(variables).removeTrivial()
	const numericPartOriginal = parameters.switch ? baseNumericPartOriginal.invert() : baseNumericPartOriginal.self()
	const numericPart = numericPartOriginal.combine()
	const factor = gcd(parameters.a, parameters.b) * (parameters.a < 0 && parameters.b < 0 ? -1 : 1)
	const numericSimplified = expression.removeTrivial(['combineNumbersInProducts', 'combineNumbersInFractions'])
	const ans = expression.combine()
	return { ...parameters, variables, expression, factor1, factor2, numericPartOriginal, numericPart, factor, numericSimplified, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
