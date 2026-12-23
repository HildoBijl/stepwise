import { sample, randomInteger } from '@step-wise/js-utils'
import { asEquation } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

import { gradeBasicFractions } from './grading.ts'

// (y+b)/(x+c) + a/x = z/x.

// Metadata.
const metadata = {
	skill: 'solveMultiVariableLinearEquationWithFractions',
	...createStepExerciseMetadata(['multiplyAllEquationTerms', 'solveMultiVariableLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const availableVariableSets = [['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r']]
const usedVariables = ['x', 'y', 'z'] as const
const constants = ['a', 'b', 'c'] as const
function generateParameters() {
	const a = randomInteger(-12, 12, { exclude: [0] })
	const b = randomInteger(-12, 12, { exclude: [0, a, -a] })
	const c = randomInteger(-12, 12, { exclude: [0, a, -a, b, -b] })
	return { ...selectRandomVariables(sample(availableVariableSets), usedVariables), a, b, c }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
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
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeBasicFractions })
