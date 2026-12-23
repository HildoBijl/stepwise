import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { asExpression } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// ((a*(x+e)^p)/(b*(x+f)^q))/((c*(x+e)^r)/(d*(x+f)^s)).

// Metadata.
const metadata = {
	skill: 'simplifyFractionOfFractionsWithVariables',
	...createStepExerciseMetadata(['multiplyDivideFractions', 'simplifyFractionWithVariables']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd', 'e', 'f', 'p', 'q', 'r', 's']
function generateParameters() {
	const a = randomInteger(-12, 12, { exclude: [-1, 0, 1] })
	const b = randomInteger(-12, 12, { exclude: [-1, 0, 1, a] })
	const c = randomInteger(-12, 12, { exclude: [-1, 0, 1, a, b] })
	const d = randomInteger(-12, 12, { exclude: [-1, 0, 1, a, b, c] })
	const e = randomInteger(-4, 4)
	const f = randomInteger(-4, 4, { exclude: [e] })
	const p = randomInteger(2, 4)
	const q = randomInteger(2, 4, { exclude: [p] })
	const r = p + randomInteger(1, 3)
	const s = q + randomInteger(1, 3)
	return {
		x: sample(variableSet),
		a, b, c, d, e, f, p, q, r, s,
		flip: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const fraction1 = asExpression('((a*(x+e)^p)/(b*(x+f)^q))', { interpretEAsConstant: false }).substitute(variables).removeTrivial([], ['combineMinusSignsInFractions'])
	const fraction2 = asExpression('((c*(x+e)^r)/(d*(x+f)^s))', { interpretEAsConstant: false }).substitute(variables).removeTrivial([], ['combineMinusSignsInFractions'])
	const baseExpression = fraction1.divide(fraction2)
	const expression = (parameters.flip ? baseExpression.invert() : baseExpression.self()).removeTrivial([], ['combineMinusSignsInFractions'])
	const singleFraction = expression.flatten(['combineProductFractions', 'flattenFractions'])
	const inBetween = singleFraction.cancel()
	const ans = expression.combine()
	return { ...parameters, variables, fraction1, fraction2, expression, singleFraction, inBetween, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
