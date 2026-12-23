import { sample, randomInteger } from '@step-wise/js-utils'
import { repeat } from '@step-wise/skill-setup'
import { asEquation } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

import { gradeWithBrackets } from './grading.ts'

// (ax+bz)y = cx + d.

// Metadata.
const metadata = {
	skill: 'solveMultiVariableLinearEquation',
	...createStepExerciseMetadata(['expandBrackets', repeat('moveEquationTerm', 2), 'pullFactorOutOfBrackets', 'multiplyAllEquationTerms']),
} satisfies StepExerciseMetadata

// Parameters.
const availableVariableSets = [['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r']]
const usedVariables = ['x', 'y', 'z'] as const
const constants = ['a', 'b', 'c', 'd'] as const
function generateParameters() {
	return {
		...selectRandomVariables(sample(availableVariableSets), usedVariables),
		a: randomInteger(-12, 12, { exclude: [0] }),
		b: randomInteger(-12, 12, { exclude: [0] }),
		c: randomInteger(-12, 12, { exclude: [0] }),
		d: randomInteger(-12, 12, { exclude: [0] }),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	// Extract parameters variables.
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const equation = asEquation('(ax+bz)y = cx + d').substitute(variables).removeTrivial()

	// Find the solution.
	const bracketsExpanded = equation.flatten(['expandProductsOfSums'])
	const termsMoved = bracketsExpanded.subtract(bracketsExpanded.left.terms[1]).subtract(bracketsExpanded.right.terms[0]).removeTrivial(['cancelSumTerms'])
	const pulledOut = termsMoved.mapLeft(left => left.factorOut(variables.x).combine())
	const product = pulledOut.left.find(expression => expression.isProduct())
	if (!product?.isProduct()) throw new Error('Expected the isolated side to contain a product.')
	const bracketTerm = product.factors.find(factor => !factor.equalStructure(variables.x))
	if (!bracketTerm) throw new Error('Expected the isolated product to contain a bracket factor.')
	const ans = termsMoved.right.divide(bracketTerm)

	// Check the solution.
	const equationWithSolution = equation.substitute({ [variables.x.toString()]: ans })
	const equationWithSolutionMergedFractions = equationWithSolution.removeTrivial(['combineProductFractions', 'combineSumFractions'])
	const equationWithSolutionExpandedBrackets = equationWithSolutionMergedFractions.combine(['expandProductsOfSums', 'expandMinusSums', 'sortSums'])

	return { ...parameters, variables, equation, termsMoved, bracketsExpanded, pulledOut, bracketTerm, ans, equationWithSolution, equationWithSolutionMergedFractions, equationWithSolutionExpandedBrackets }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeWithBrackets })
