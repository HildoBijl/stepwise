import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { type Expression, asExpression, expressionChecks, expressionComparisons } from '@step-wise/cas'
import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

const { hasNegativeExponent, hasFractionWithinFraction } = expressionChecks
const { areEquivalent, areEqualExceptOrder } = expressionComparisons

// (a*(x+c)^p*(x+d)^q)/(b*(x+d)^r*(x+e)^s*(x+c)^t).
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd', 'e', 'p', 'q', 'r', 's', 't']

export default buildStepExercise({
	metadata: {
		skill: 'simplifyFractionOfFractionsWithVariables',
		...createStepExerciseMetadata(['rewriteNegativePower', 'multiplyDivideFractions', 'simplifyFractionWithVariables']),
		comparisons: {
			withoutNegativeExponents: (input: Expression, correct: Expression) => !hasNegativeExponent(input) && areEquivalent(input, correct),
			singleFraction: (input: Expression, correct: Expression) => input.isFraction() && !hasFractionWithinFraction(input) && areEquivalent(input, correct),
			ans: (input: Expression, correct: Expression) => areEqualExceptOrder(input.combine(), input.flatten()) && areEquivalent(input, correct),
		},
	},

	generateParameters() {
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
	},

	getSolution({ parameters }) {
		const variables = selectExpressionParameters(parameters, usedVariables, constants)
		const part1 = asExpression('a*(x+c)^p*(x+d)^q', { interpretEAsConstant: false }).substitute(variables).removeTrivial([], ['combineMinusSignsInFractions'])
		const part2 = asExpression('b*(x+d)^r*(x+e)^s*(x+c)^t', { interpretEAsConstant: false }).substitute(variables).removeTrivial([], ['combineMinusSignsInFractions'])
		const expression = (parameters.flip ? part2.divide(part1) : part1.divide(part2)).removeTrivial([], ['combineMinusSignsInFractions'])
		const part1WithoutNegativeExponents = part1.removeTrivial(['rewriteNegativePowersAsFractions'])
		const part2WithoutNegativeExponents = part2.removeTrivial(['rewriteNegativePowersAsFractions'])
		const withoutNegativeExponents = expression.removeTrivial(['rewriteNegativePowersAsFractions'])
		const singleFraction = withoutNegativeExponents.removeTrivial(['combineProductFractions', 'flattenFractions'])
		const inBetween = singleFraction.cancel()
		const ans = expression.combine()
		return { ...parameters, variables, part1, part2, part1WithoutNegativeExponents, part2WithoutNegativeExponents, expression, withoutNegativeExponents, singleFraction, inBetween, ans }
	},

	gradeInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading('withoutNegativeExponents')
			case 2: return unavailableGrading('singleFraction')
			default: return unavailableGrading('ans')
		}
	},
})
