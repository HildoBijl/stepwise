import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { asExpression, asEquation, expressionComparisons } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeTermThenFactor } from './grading.ts'

// a/(x+b)+c=d.

// Metadata.
const metadata = {
	skill: 'solveLinearEquationWithFractions',
	...createStepExerciseMetadata(['moveEquationTerm', 'moveEquationFactor', 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x'] as const
const constants = ['a', 'b', 'c', 'd'] as const
function generateParameters() {
	const a = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	const b = randomInteger(-8, 8, { exclude: [0] })
	const c = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	const d = randomInteger(-8, 8, { exclude: [0, c, -c] })
	return { x: sample(variableSet), a, b, c, d, switchSides: randomBoolean() }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
const { areEqualExceptOrder } = expressionComparisons
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { a, b, c, d, switchSides } = parameters
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const baseEquation = asEquation('a/(x+b)+c=d').substitute(variables).removeTrivial()
	const equation = switchSides ? baseEquation.switchSides() : baseEquation.self()
	const baseTermMoved = asEquation(`a/(x+b)=${d - c}`).substitute(variables).removeTrivial()
	const termMoved = switchSides ? baseTermMoved.switchSides() : baseTermMoved.self()
	const baseFactorMoved = asEquation(`a=${d - c}(x+b)`).substitute(variables).removeTrivial()
	const factorMoved = switchSides ? baseFactorMoved.switchSides() : baseFactorMoved.self()
	const expanded = factorMoved.combine(['expandProductsOfSums'])
	const baseCleaned = asEquation(`a-(${(d - c) * b})=${d - c}x`).substitute(variables).combine()
	const cleaned = switchSides ? baseCleaned.switchSides() : baseCleaned.self()
	const factor = asExpression(d - c)
	const solution = asExpression(`(${a - (d - c) * b})/${d - c}`)
	const ans = solution.combine()
	const canCleanSolution = !areEqualExceptOrder(solution, ans)
	const equationInserted = equation.substitute({ [variables.x.toString()]: ans })
	const sideValue = equationInserted.left.normalize()
	return { ...parameters, variables, equation, termMoved, factorMoved, expanded, cleaned, factor, solution, ans, canCleanSolution, equationInserted, sideValue }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeTermThenFactor })
