import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { and } from '@step-wise/skill-setup'
import { type Expression, asExpression, expressionComparisons } from '@step-wise/cas'
import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

const { areEquivalent, areEqualExceptOrder } = expressionComparisons

// (a*x^c)/(b*x^d*(x+f)).
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd', 'f']

export default buildStepExercise({
	metadata: {
		skill: 'simplifyFractionWithVariables',
		...createStepExerciseMetadata(['simplifyFraction', and('rewritePower', 'cancelFractionFactors')]),
		comparisons: {
			numericSimplified: (input: Expression, correct: Expression) => areEqualExceptOrder(input.flatten().simplify(['combineNumbersInProducts', 'combineNumbersInFractions']), input.flatten()) && areEquivalent(input, correct),
			ans: (input: Expression, correct: Expression) => areEqualExceptOrder(input.combine(), input.flatten()) && areEquivalent(input, correct),
		},
	},

	generateParameters() {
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
	},

	getSolution({ parameters }) {
		const variables = selectExpressionParameters(parameters, usedVariables, constants)
		const baseExpression = asExpression('(a*x^c)/(b*x^d*(x+f))').substitute(variables).removeTrivial()
		const expression = parameters.switch ? baseExpression.invert() : baseExpression.self()
		const baseNumericPartOriginal = asExpression('a/b').substitute(variables).removeTrivial()
		const numericPartOriginal = parameters.switch ? baseNumericPartOriginal.invert() : baseNumericPartOriginal.self()
		const numericPart = numericPartOriginal.combine()
		const numericSimplified = expression.removeTrivial(['combineNumbersInProducts', 'combineNumbersInFractions'])
		const ans = expression.combine()
		return { ...parameters, variables, expression, numericPartOriginal, numericPart, numericSimplified, ans }
	},

	checkInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading('numericSimplified')
			default: return unavailableGrading('ans')
		}
	},
})
