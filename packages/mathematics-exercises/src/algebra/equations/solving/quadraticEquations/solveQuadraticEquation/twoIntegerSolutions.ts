import { sample, randomInteger } from '@step-wise/js-utils'
import { asExpression, asEquation } from '@step-wise/cas'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// a*x^2+b*x+c=0

// Metadata.
const metadata = {
	skill: 'solveQuadraticEquation',
	weight: 2,
	...createStepExerciseMetadata(['substituteANumber', 'substituteANumber', 'calculateSumOfProducts', undefined, 'simplifyFraction']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x'] as const
const constants = ['a', 'b', 'c'] as const
function generateParameters({ example }: GenerateExerciseParametersInput) {
	const a = randomInteger(example ? 2 : -6, 6, { exclude: [0] })
	const x1 = randomInteger(example ? -8 : -12, example ? 8 : 12)
	const x2 = randomInteger(example ? -8 : -12, example ? 8 : 12, { exclude: [x1] })
	const b = -a * (x1 + x2)
	const c = a * x1 * x2
	return { x: sample(variableSet), a: asExpression(a), b: asExpression(b), c: asExpression(c) }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const equation = asEquation('a*x^2 + b*x + c = 0').substitute(variables).removeTrivial()
	const solutionFull = asExpression('(-b±sqrt(b^2-4*a*c))/(2a)').substitute(variables).removeTrivial()
	const rootFull = solutionFull.find(term => term.isSqrt())
	if (!rootFull?.isSqrt()) throw new Error('Expected the quadratic formula to contain a square root.')
	const DFull = rootFull.radicand
	const D = DFull.combine()
	const solutionHalfSimplified = asExpression('(-b±sqrt(D))/(2a)').substitute({ ...variables, D }).removeTrivial([], ['simplifyZeroRadicandRoots'])
	const solution = solutionFull.combine()
	const solutionsSplit = solution.getSingular().map(solution => solution.removeTrivial())
	const solutions = solutionsSplit.map(solution => solution.combine())
	const numSolutions = solutions.length
	const equationsSubstituted = solutions.map(solution => equation.substitute({ [variables.x.toString()]: solution }))
	const [ans1, ans2] = solutions
	return { ...parameters, variables, equation, solutionFull, rootFull, DFull, D, solutionHalfSimplified, solution, solutionsSplit, solutions, numSolutions, equationsSubstituted, ans1, ans2 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
