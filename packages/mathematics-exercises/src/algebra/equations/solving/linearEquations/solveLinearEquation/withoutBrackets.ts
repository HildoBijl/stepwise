import { sample, randomInteger } from '@step-wise/js-utils'
import { asExpression, asEquation, expressionComparisons } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeWithoutBrackets } from './grading.ts'

// a*x+b=c*x+d.

// Metadata.
const metadata = {
	skill: 'solveLinearEquation',
	...createStepExerciseMetadata(['moveEquationTerm', 'mergeSimilarTerms', 'solveProductEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x'] as const
const constants = ['a', 'b', 'c', 'd'] as const
function generateParameters() {
	const a = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	const b = randomInteger(-8, 8, { exclude: [0, a, -a] })
	const c = randomInteger(-8, 8, { exclude: [-1, 0, 1, a] })
	const d = randomInteger(-8, 8, { exclude: [0] })
	return { x: sample(variableSet), a, b, c, d }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
const { areEqualExceptOrder } = expressionComparisons
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { a, b, c, d } = parameters
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const equation = asEquation('a*x+b=c*x+d').substitute(variables).removeTrivial()
	const moved = asEquation('a*x-c*x=d-b').substitute(variables).removeTrivial()
	const cleaned = moved.combine()
	const factor = asExpression(a - c)
	const solution = asExpression(`${d - b}/${a - c}`)
	const ans = solution.normalize()
	const canCleanSolution = !areEqualExceptOrder(solution, ans)
	const equationInserted = equation.substitute({ [variables.x.toString()]: ans })
	const sideValue = equationInserted.left.normalize()
	return { ...parameters, variables, equation, moved, cleaned, factor, solution, ans, canCleanSolution, equationInserted, sideValue }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeWithoutBrackets })
