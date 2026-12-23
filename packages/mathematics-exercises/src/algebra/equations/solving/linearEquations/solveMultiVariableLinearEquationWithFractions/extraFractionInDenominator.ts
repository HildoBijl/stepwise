import { sample, randomInteger } from '@step-wise/js-utils'
import { asEquation } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

import { gradeExtraDenominator } from './grading.ts'

// 1/(a/w+b/x) = y/z.

// Metadata.
const metadata = {
	skill: 'solveMultiVariableLinearEquationWithFractions',
	...createStepExerciseMetadata(['simplifyFractionOfFractionSumsWithMultipleVariables', 'multiplyAllEquationTerms', 'solveMultiVariableLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const availableVariableSets = [['a', 'b', 'c', 'd'], ['w', 'x', 'y', 'z'], ['p', 'q', 'r', 's']]
const usedVariables = ['w', 'x', 'y', 'z'] as const
const constants = ['a', 'b'] as const
function generateParameters() {
	return {
		...selectRandomVariables(sample(availableVariableSets), usedVariables),
		a: randomInteger(-12, 12, { exclude: [0] }),
		b: randomInteger(-12, 12, { exclude: [0] }),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	// Extract parameters variables.
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const equation = asEquation('1/(a/w+b/x) = y/z').substitute(variables).removeTrivial()

	// Find the solution.
	const simplified = equation.mapLeft(side => side.combine(['combineSumFractions']))
	const multiplied = simplified.mapSides(side => side.multiply(simplified.left.denominator).multiply(simplified.right.denominator)).combine()
	const expanded = multiplied.combine(['expandProductsOfSums', 'expandMinusSums'])
	const termToMove = expanded.right.terms.find(term => term.dependsOn(variables.x))
	if (!termToMove) throw new Error('Expected the expanded equation to contain a term depending on the target variable.')
	const shifted = expanded.subtract(termToMove).combine()
	const pulledOut = shifted.mapLeft(side => side.factorOut(variables.x).combine())
	const bracketFactor = pulledOut.left.factors.find(factor => !variables.x.equals(factor))
	if (!bracketFactor) throw new Error('Expected the isolated side to contain a bracket factor.')
	const ans = pulledOut.right.divide(bracketFactor).combine()

	return { ...parameters, variables, equation, simplified, multiplied, expanded, termToMove, shifted, pulledOut, bracketFactor, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeExtraDenominator })
