import { sample, randomInteger } from '@step-wise/js-utils'
import { repeat } from '@step-wise/skill-setup'
import { asEquation } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

import { gradeWithoutBrackets } from './grading.ts'

// x/y + a = bz + cx.

// Metadata.
const metadata = {
	skill: 'solveMultiVariableLinearEquation',
	...createStepExerciseMetadata([repeat('moveEquationTerm', 2), 'pullFactorOutOfBrackets', 'multiplyAllEquationTerms']),
} satisfies StepExerciseMetadata

// Parameters.
const availableVariableSets = [['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r']]
const usedVariables = ['x', 'y', 'z'] as const
const constants = ['a', 'b', 'c'] as const
function generateParameters() {
	return {
		...selectRandomVariables(sample(availableVariableSets), usedVariables),
		a: randomInteger(-12, 12, { exclude: [0] }),
		b: randomInteger(-12, 12, { exclude: [0] }),
		c: randomInteger(-12, 12, { exclude: [0] }),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	// Extract parameters variables.
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const equation = asEquation('x/y + a = bz + cx').substitute(variables).removeTrivial()

	// Find the solution.
	const termsMoved = equation.subtract(equation.left.terms[1]).subtract(equation.right.terms[1]).removeTrivial(['cancelSumTerms'])
	const pulledOut = termsMoved.mapLeft(left => left.factorOut(variables.x).combine())
	const product = pulledOut.left.find(expression => expression.isProduct())
	if (!product?.isProduct()) throw new Error('Expected the isolated side to contain a product.')
	const bracketTerm = product.factors.find(factor => !factor.equalStructure(variables.x))
	if (!bracketTerm) throw new Error('Expected the isolated product to contain a bracket factor.')
	const ans = termsMoved.right.divide(bracketTerm)
	const ansCleaned = ans.normalize(['expandProductsOfSums'])

	// Check the solution.
	const equationWithSolution = equation.substitute({ [variables.x.toString()]: ansCleaned })
	const equationWithSolutionMergedFractions = equationWithSolution.removeTrivial(['flattenFractions', 'expandMinusSums', 'combineProductFractions', 'combineSumFractions'])
	const equationWithSolutionExpandedBrackets = equationWithSolutionMergedFractions.combine(['expandProductsOfSums', 'expandMinusSums', 'sortSums'])

	return { ...parameters, variables, equation, termsMoved, pulledOut, bracketTerm, ans, ansCleaned, equationWithSolution, equationWithSolutionMergedFractions, equationWithSolutionExpandedBrackets }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeWithoutBrackets })
