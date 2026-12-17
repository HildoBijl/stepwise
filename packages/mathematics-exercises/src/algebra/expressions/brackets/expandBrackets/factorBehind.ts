import { sample, randomInteger, randomBoolean, count } from '@step-wise/js-utils'
import { type Expression, asExpression, expressionChecks, expressionComparisons } from '@step-wise/cas'
import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

const { hasSumWithinProduct } = expressionChecks
const { areEqualExceptOrder, areEquivalent } = expressionComparisons

// (bx+c)*ax^n = bx^(n+1) + cax^n.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'n']

export default buildStepExercise({
	metadata: {
		skill: 'expandBrackets',
		...createStepExerciseMetadata([undefined, 'simplifyNumberProduct', 'rewritePower']),
		comparisons: {
			expanded: (input: Expression, correct: Expression) => !hasSumWithinProduct(input) && areEquivalent(input, correct),
			numbersMerged: (input: Expression, correct: Expression) => !hasSumWithinProduct(input) && !input.some(term => term.isProduct() && count(term.factors, factor => factor.isNumeric()) > 1) && areEquivalent(input, correct),
			ans: areEqualExceptOrder,
		},
	},

	generateParameters() {
		return {
			x: sample(variableSet),
			a: randomInteger(2, 8),
			b: randomInteger(2, 8),
			c: randomInteger(-8, 8, { exclude: [0] }),
			n: randomInteger(1, 3),
			xFirst: randomBoolean(),
		}
	},

	getSolution({ parameters }) {
		const variables = selectExpressionParameters(parameters, usedVariables, constants)
		const factor = asExpression('a*x^n').substitute(variables).removeTrivial()
		const sum = asExpression(parameters.xFirst ? 'b*x+c' : 'c+b*x').substitute(variables).removeTrivial()
		const expression = sum.multiply(factor).removeTrivial()
		const expanded = expression.flatten(['expandProductsOfSums', 'expandMinusSums'])
		const numbersMerged = expanded.flatten(['combineNumbersInProducts', 'combineMinusSignsInProducts', 'removeDoubleNegatives'])
		const ans = numbersMerged.flatten(['combineLikeFactors', 'combineNumbersInSums'])
		return { ...parameters, variables, factor, sum, expression, expanded, numbersMerged, ans }
	},

	gradeInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading('expanded')
			case 2: return unavailableGrading('numbersMerged')
			default: return unavailableGrading('ans')
		}
	},
})
