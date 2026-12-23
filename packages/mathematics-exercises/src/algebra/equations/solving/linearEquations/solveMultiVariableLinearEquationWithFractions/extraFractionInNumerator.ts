import { sample, randomInteger } from '@step-wise/js-utils'
import { asEquation } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

import { gradeExtraNumerator } from './grading.ts'

// (ax-x^2/y)/(bx^2) = cz.

// Metadata.
const metadata = {
	skill: 'solveMultiVariableLinearEquationWithFractions',
	...createStepExerciseMetadata(['simplifyFractionOfFractionSumsWithMultipleVariables', 'multiplyAllEquationTerms', 'solveMultiVariableLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const availableVariableSets = [['a', 'b', 'c'], ['w', 'x', 'y'], ['p', 'q', 'r']]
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
	const equation = asEquation('(ax-x^2/y)/(bx^2) = cz').substitute(variables).removeTrivial()

	// Find the solution.
	const simplified = equation.mapLeft(left => left.combine(['combineSumFractions']))
	const multiplied = simplified.mapSides(side => side.multiply(simplified.left.denominator)).combine()
	const shifted = multiplied.subtract(multiplied.left.terms[1]).cancel()
	const pulledOut = shifted.mapRight(side => side.factorOut(variables.x).combine())
	const bracketFactor = pulledOut.right.factors.find(factor => !variables.x.equals(factor))
	if (!bracketFactor) throw new Error('Expected the isolated side to contain a bracket factor.')
	const ans = pulledOut.left.divide(bracketFactor).combine()

	return { ...parameters, variables, equation, simplified, multiplied, shifted, pulledOut, bracketFactor, ans }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeExtraNumerator })
