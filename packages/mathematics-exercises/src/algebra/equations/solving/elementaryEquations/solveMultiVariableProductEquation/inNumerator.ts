import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { gcd } from '@step-wise/math-tools'
import { asExpression, asEquation } from '@step-wise/cas'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectRandomVariables, selectExpressionParameters } from '#generationTools'

import { gradeNumerator } from '../grading.ts'

// (axy)/(bz) = cz.

// Metadata.
const metadata = {
	skill: 'solveMultiVariableProductEquation',
	...createStepExerciseMetadata(['moveEquationFactor', 'simplifyFractionWithVariables', 'checkMultiVariableEquationSolution']),
} satisfies StepExerciseMetadata

// Parameters.
const availableVariableSets = [['a', 'b', 'c'], ['x', 'y', 'z'], ['p', 'q', 'r']]
const usedVariables = ['x', 'y', 'z'] as const
const constants = ['a', 'b', 'c'] as const
function generateParameters({ example }: GenerateExerciseParametersInput) {
	return {
		...selectRandomVariables(sample(availableVariableSets), usedVariables),
		a: example ? 1 : randomInteger(-12, 12, { exclude: [0] }),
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
	const baseEquation = asEquation('(a*x*y)/(b*z) = c*z').substitute(variables).removeTrivial()
	const equation = switchSides ? baseEquation.switchSides() : baseEquation.self()
	const factor1 = asExpression('b*z').substitute(variables).removeTrivial()
	const factor2 = asExpression('a*y').substitute(variables).removeTrivial()
	const baseIsolated = asEquation('x = (c*z*b*z)/(a*y)').substitute(variables).removeTrivial()
	const isolated = switchSides ? baseIsolated.switchSides() : baseIsolated.self()
	const isolatedSolution = switchSides ? isolated.left : isolated.right
	const fractionGcd = gcd(a, b * c)
	const canSimplifyFraction = fractionGcd !== 1
	const ans = isolatedSolution.combine()
	const equationWithSolution = equation.substitute({ [variables.x.toString()]: ans })
	const equationWithSolutionCleaned = equationWithSolution.combine()
	const checkLeft = equationWithSolution.left.combine()
	const checkRight = equationWithSolution.right.combine()
	return { ...parameters, variables, equation, factor1, factor2, isolated, isolatedSolution, canSimplifyFraction, ans, equationWithSolution, equationWithSolutionCleaned, checkLeft, checkRight }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeNumerator })
