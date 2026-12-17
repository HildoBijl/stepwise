import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { type Expression, asExpression, asEquation, expressionComparisons, expressionChecks } from '@step-wise/cas'
import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

const { areEqualExceptOrder, areEquivalent } = expressionComparisons
const { hasSumWithinProduct } = expressionChecks

// Multiply a*x+b+c/x+d/x^2=0 by ex^n.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c', 'd', 'e', 'n']

export default buildStepExercise({
	metadata: {
		skill: 'multiplyAllEquationTerms',
		...createStepExerciseMetadata(['multiplyBothEquationSides', 'expandBrackets', 'simplifyFractionWithVariables']),
		comparisons: {
			form: { compareSide: areEquivalent },
			expanded: { compareSide: (input: Expression, correct: Expression) => !hasSumWithinProduct(input) && areEquivalent(input, correct) },
			ans: { compareSide: areEqualExceptOrder },
		},
	},

	generateParameters({ example }) {
		return {
			x: sample(variableSet),
			a: randomInteger(-8, 8, { exclude: [-1, 0, 1] }),
			b: randomInteger(-8, 8, { exclude: [0] }),
			c: randomInteger(-8, 8, { exclude: [-1, 0, 1] }),
			d: example ? 0 : randomInteger(-8, 8, { exclude: [0] }),
			e: randomInteger(example ? 2 : -8, 8, { exclude: [-1, 0, 1] }),
			n: example ? 1 : randomInteger(1, 3),
			aLeft: example ? true : randomBoolean(),
			bLeft: randomBoolean(),
			cLeft: randomBoolean(),
			dLeft: randomBoolean(),
		}
	},

	getSolution({ parameters }) {
		// Assemble the equation.
		const variables = selectExpressionParameters(parameters, usedVariables, constants)
		const terms = ['a*x', 'b', 'c/x', 'd/x^2'].map(term => asExpression(term).substitute(variables))
		const termsLeft = [parameters.aLeft, parameters.bLeft, parameters.cLeft, parameters.dLeft]
		let left = asExpression(0)
		let right = asExpression(0)
		terms.forEach((term, index) => {
			if (termsLeft[index]) left = left.add(term)
			else right = right.add(term)
		})
		const equation = asEquation({ left, right }).removeTrivial()
		const factor = asExpression('e*x^n', { interpretEAsConstant: false }).substitute(variables).removeTrivial()

		// Manipulate the equation.
		const form = equation.multiplyLeft(factor).flatten()
		const expandedIntermediate = form.removeTrivial(['expandProductsOfSums', 'expandMinusSums'])
		const expanded = expandedIntermediate.cancel(['expandProductsOfSums', 'combineProductFractions', 'combineLikeFactors'])
		const ans = expanded.combine()
		return { ...parameters, variables, equation, factor, form, expandedIntermediate, expanded, ans }
	},

	gradeInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading('form')
			case 2: return unavailableGrading('expanded')
			default: return unavailableGrading('ans')
		}
	},
})
