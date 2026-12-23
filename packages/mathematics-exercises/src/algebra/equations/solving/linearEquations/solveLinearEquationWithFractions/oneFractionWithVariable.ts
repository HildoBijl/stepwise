import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { asExpression, asEquation, expressionComparisons } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeFactor } from './grading.ts'

// (a*x+b)/(x+c)=d.

// Metadata.
const metadata = {
	skill: 'solveLinearEquationWithFractions',
	...createStepExerciseMetadata(['moveEquationFactor', 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x'] as const
const constants = ['a', 'b', 'c', 'd'] as const
function generateParameters() {
	const a = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	const c = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	const b = randomInteger(-8, 8, { exclude: [0, a * c] })
	const d = randomInteger(-8, 8, { exclude: [0, a] })
	return { x: sample(variableSet), a, b, c, d, switchSides: randomBoolean() }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
const { areEqualExceptOrder } = expressionComparisons
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { a, b, c, d, switchSides } = parameters
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const baseEquation = asEquation('(a*x+b)/(x+c)=d').substitute(variables).removeTrivial()
	const equation = switchSides ? baseEquation.switchSides() : baseEquation.self()
	const baseFactorMoved = asEquation('a*x+b=d(x+c)').substitute(variables).removeTrivial()
	const factorMoved = switchSides ? baseFactorMoved.switchSides() : baseFactorMoved.self()
	const expanded = factorMoved.combine(['expandProductsOfSums'])
	const termMoved = asEquation(switchSides ? `d*x-a*x=b-(${d * c})` : `a*x-d*x=(${d * c})-b`).substitute(variables).removeTrivial()
	const cleaned = termMoved.combine()
	const factor = asExpression(switchSides ? d - a : a - d)
	const solution = asExpression(switchSides ? `(${b - d * c})/${d - a}` : `(${d * c - b})/${a - d}`)
	const ans = solution.combine()
	const canCleanSolution = !areEqualExceptOrder(solution, ans)
	const equationInserted = equation.substitute({ [variables.x.toString()]: ans })
	const sideValue = equationInserted.left.normalize()
	return { ...parameters, variables, equation, factorMoved, expanded, termMoved, cleaned, factor, solution, ans, canCleanSolution, equationInserted, sideValue }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeFactor })
