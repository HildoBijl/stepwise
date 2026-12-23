import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { asExpression, asEquation, expressionComparisons } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeWithBrackets } from './grading.ts'

// a*(x+b)+e=c*(x+d).

// Metadata.
const metadata = {
	weight: 2,
	skill: 'solveLinearEquation',
	...createStepExerciseMetadata(['expandBrackets', 'moveEquationTerm', 'mergeSimilarTerms', 'solveProductEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x'] as const
const constants = ['a', 'b', 'c', 'd', 'e'] as const
function generateParameters() {
	const a = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	const b = randomInteger(-8, 8, { exclude: [0, a, -a] })
	const c = randomInteger(-8, 8, { exclude: [-1, 0, 1, a] })
	const d = randomInteger(-8, 8, { exclude: [0] })
	const e = randomInteger(-8, 8, { exclude: [0] })
	return { x: sample(variableSet), a, b, c, d, e, switchSides: randomBoolean(), bracketsRight: randomBoolean() }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
const { areEqualExceptOrder } = expressionComparisons
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { a, b, c, d, e, switchSides, bracketsRight } = parameters
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const baseEquation = asEquation(bracketsRight ? 'a*(x+b)+e=c*(x+d)' : 'a*(x+b)+e=c*x+d', { interpretEAsConstant: false }).substitute(variables).removeTrivial()
	const equation = switchSides ? baseEquation.switchSides() : baseEquation.self()
	const baseMoved = asEquation(`a*x-c*x=${bracketsRight ? c * d : d}-(${a * b + e})`).substitute(variables).removeTrivial(['expandMinusSums'])
	const moved = switchSides ? baseMoved.negate().removeTrivial(['expandMinusSums', 'removeDoubleNegatives']) : baseMoved.self()
	const cleaned = moved.combine()
	const factor = asExpression(switchSides ? c - a : a - c)
	const solution = asExpression(`${(bracketsRight ? c * d : d) - (a * b + e)}/${a - c}`)
	const ans = solution.normalize()
	const canCleanSolution = !areEqualExceptOrder(solution, ans)
	const equationInserted = equation.substitute({ [variables.x.toString()]: ans })
	const sideValue = equationInserted.left.normalize()
	return { ...parameters, variables, equation, expanded: equation.combine(['expandProductsOfSums']), moved, cleaned, factor, solution, ans, canCleanSolution, equationInserted, sideValue }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeWithBrackets })
