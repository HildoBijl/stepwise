import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { asExpression } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeNegativePowersInput as gradeInput } from './grading.ts'

// (a*(x+c)^p*(x+d)^q)/(b*(x+d)^r*(x+e)^s*(x+c)^t).

// Metadata.
const metadata = {
	skill: 'simplifyFractionOfFractionsWithVariables',
	...createStepExerciseMetadata(['rewriteNegativePower', 'multiplyDivideFractions', 'simplifyFractionWithVariables']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd', 'e', 'p', 'q', 'r', 's', 't']
function generateParameters() {
	for (let attempt = 0; attempt < 100; attempt++) {
		const a = randomInteger(-12, 12, { exclude: [-1, 0, 1] })
		const b = randomInteger(-12, 12, { exclude: [-1, 0, 1, a] })
		const c = randomInteger(-4, 4)
		const d = randomInteger(-4, 4, { exclude: [c] })
		const e = randomInteger(-4, 4, { exclude: [c, d] })
		if (c !== 0 && d !== 0 && e !== 0) continue
		const p = randomInteger(-4, 4, { exclude: [0] })
		const q = randomInteger(-4, 4, { exclude: [0] })
		const r = randomInteger(-4, 4, { exclude: [0, q] })
		const s = randomInteger(-4, 4, { exclude: [0] })
		const t = randomInteger(-4, 4, { exclude: [0, p] })
		if (Math.sign(p) === Math.sign(q) && Math.sign(p) === Math.sign(r) && Math.sign(p) === Math.sign(s) && Math.sign(p) === Math.sign(t)) continue
		if (Math.sign(q) !== Math.sign(r) && Math.sign(p) !== Math.sign(t)) continue
		return {
			x: sample(variableSet),
			a, b,
			c, d, e,
			p, q, r, s, t,
			flip: randomBoolean(),
		}
	}
	throw new Error('Failed to generate valid negative-power fraction parameters after 100 attempts.')
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const part1 = asExpression('a*(x+c)^p*(x+d)^q', { interpretEAsConstant: false }).substitute(variables).removeTrivial([], ['combineMinusSignsInFractions'])
	const part2 = asExpression('b*(x+d)^r*(x+e)^s*(x+c)^t', { interpretEAsConstant: false }).substitute(variables).removeTrivial([], ['combineMinusSignsInFractions'])
	const expression = (parameters.flip ? part2.divide(part1) : part1.divide(part2)).removeTrivial([], ['combineMinusSignsInFractions'])
	const part1WithoutNegativeExponents = part1.removeTrivial(['rewriteNegativePowersAsFractions'])
	const part2WithoutNegativeExponents = part2.removeTrivial(['rewriteNegativePowersAsFractions'])
	const withoutNegativeExponents = expression.removeTrivial(['rewriteNegativePowersAsFractions'])
	const singleFraction = withoutNegativeExponents.removeTrivial(['combineMinusSignsInFractions', 'combineProductFractions', 'flattenFractions'])
	const inBetween = singleFraction.cancel()
	const ans = expression.combine()
	return { ...parameters, variables, part1, part2, part1WithoutNegativeExponents, part2WithoutNegativeExponents, expression, withoutNegativeExponents, singleFraction, inBetween, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
