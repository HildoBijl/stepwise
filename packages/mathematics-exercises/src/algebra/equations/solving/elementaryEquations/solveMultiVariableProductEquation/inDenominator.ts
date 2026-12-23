import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { gcd } from '@step-wise/math-tools'
import { asEquation } from '@step-wise/cas'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

import { gradeDenominator } from '../grading.ts'

// (ay)/(bx) = cz.

// Metadata.
const metadata = {
	skill: 'solveMultiVariableProductEquation',
	...createStepExerciseMetadata(['moveEquationFactor', 'moveEquationFactor', 'simplifyFractionWithVariables', 'checkMultiVariableEquationSolution']),
} satisfies StepExerciseMetadata

// Parameters.
const availableVariableSets = [['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r']]
const usedVariables = ['x', 'y', 'z'] as const
const constants = ['a', 'b', 'c'] as const
function generateParameters({ example }: GenerateExerciseParametersInput) {
	return {
		...selectRandomVariables(sample(availableVariableSets), usedVariables),
		a: randomInteger(-12, 12, { exclude: [0] }),
		b: example ? 1 : randomInteger(1, 12, { exclude: [0] }),
		c: randomInteger(-12, 12, { exclude: [0] }),
		switchSides: randomBoolean(),
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { a, b, c, switchSides } = parameters
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const baseEquation = asEquation('(a*y)/(b*x) = c*z').substitute(variables).removeTrivial()
	const equation = switchSides ? baseEquation.switchSides() : baseEquation.self()
	const factor = switchSides ? equation.left : equation.right
	const baseMoved = asEquation('(a*y)/b = c*z*x').substitute(variables).removeTrivial()
	const moved = switchSides ? baseMoved.switchSides() : baseMoved.self()
	const baseIsolated = asEquation('(a*y)/(b*c*z) = x').substitute(variables).removeTrivial()
	const isolated = switchSides ? baseIsolated.switchSides() : baseIsolated.self()
	const isolatedSolution = switchSides ? isolated.right : isolated.left
	const fractionGcd = gcd(a, b * c)
	const canSimplifyFraction = fractionGcd !== 1
	const ans = isolatedSolution.combine()
	const equationWithSolution = equation.substitute({ [variables.x.toString()]: ans })
	const equationWithSolutionCleaned = equationWithSolution.combine()
	const checkLeft = equationWithSolution.left.combine()
	const checkRight = equationWithSolution.right.combine()
	return { ...parameters, variables, equation, factor, moved, isolated, isolatedSolution, fractionGcd, canSimplifyFraction, ans, equationWithSolution, equationWithSolutionCleaned, checkLeft, checkRight }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeDenominator })
