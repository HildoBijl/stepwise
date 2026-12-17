import { sample, randomInteger } from '@step-wise/js-utils'
import { type Equation, type Expression, asEquation, expressionComparisons, expressionChecks, equationComparisons, equationChecks } from '@step-wise/cas'
import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

// (y+b)/(x+c) + a/x = z/x.
const availableVariableSets = [['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r']]
const usedVariables = ['x', 'y', 'z']
const constants = ['a', 'b', 'c']

export default buildStepExercise({
	metadata: {
		skill: 'solveMultiVariableLinearEquationWithFractions',
		...createStepExerciseMetadata(['multiplyAllEquationTerms', 'solveMultiVariableLinearEquation']),
		comparisons: {
			multiplied: (input: Equation, correct: Equation) => equationComparisons.haveEquivalentSides(input, correct) && !equationChecks.hasFraction(input), // No fractions left.
			ans: (input: Expression, correct: Expression) => !expressionChecks.hasFractionWithinFraction(input) && expressionComparisons.areEquivalent(input, correct),
		},
	},

	generateParameters() {
		const a = randomInteger(-12, 12, { exclude: [0] })
		const b = randomInteger(-12, 12, { exclude: [0, a, -a] })
		const c = randomInteger(-12, 12, { exclude: [0, a, -a, b, -b] })
		return { ...selectRandomVariables(sample(availableVariableSets), usedVariables), a, b, c }
	},

	getSolution({ parameters }) {
		// Extract parameters variables.
		const variables = selectExpressionParameters(parameters, usedVariables, constants)
		const equation = asEquation('(y+b)/(x+c) + a/x = z/x').substitute(variables).removeTrivial()

		// Find the solution.
		const factor1 = variables.x
		const factor2 = equation.left.terms[0].denominator
		const factor = factor1.multiply(factor2)
		const multiplied = equation.mapLeft(side => side.mapTerms(term => term.multiply(factor))).mapRight(side => side.multiply(factor)).cancel(['combineProductFractions'])
		const expanded = multiplied.simplify(['expandProductsOfSums', 'expandMinusSums', 'combineNumbersInProducts'])
		const merged = expanded.combine()
		const shifted = merged.subtract(merged.left.terms[2]).subtract(merged.right.terms[0]).cancel()
		const pulledOut = shifted.mapLeft(side => side.factorOut(variables.x).combine())
		const bracketFactor = pulledOut.left.factors.find(factor => !variables.x.equals(factor))
		if (!bracketFactor) throw new Error('Expected the isolated side to contain a bracket factor.')
		const ans = pulledOut.right.divide(bracketFactor)

		return { ...parameters, variables, equation, factor1, factor2, factor, multiplied, expanded, merged, shifted, pulledOut, bracketFactor, ans }
	},

	gradeInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading('multiplied')
			default: return unavailableGrading('ans')
		}
	},
})
