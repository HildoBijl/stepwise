import { sample, randomInteger } from '@step-wise/js-utils'
import { asExpression, asEquation } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// a*x^2+b*x+c=0

// Metadata.
const metadata = {
	skill: 'solveQuadraticEquation',
	weight: 1,
	...createStepExerciseMetadata(['substituteANumber', 'substituteANumber', 'calculateSumOfProducts', undefined, 'simplifyFraction']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x'] as const
const constants = ['a', 'b', 'c'] as const
function generateParameters() {
	// We want integer coefficients in the equation, but a possibly non-integer solution "numerator/denominator". So we set up the equation a*(x - numerator/denominator)^2 = 0, rewrite it to a*x^2 - 2*a*(numerator/denominator) + a*(numerator/denominator)^2 = 0, and check if this gives integer coefficients.
	let a = 0, denominator = 1, numerator = 0
	for (let attempt = 0; attempt < 100; attempt++) {
		a = randomInteger(-6, 6, { exclude: [0] })
		numerator = randomInteger(-12, 12)
		denominator = randomInteger(-6, 6, { exclude: [0] })
		if (2 * a * numerator % denominator === 0 && a * numerator ** 2 % denominator ** 2 === 0 && numerator !== 0) break
	}
	if (2 * a * numerator % denominator !== 0 || a * numerator ** 2 % denominator ** 2 !== 0 || numerator === 0) throw new Error('Failed to generate a quadratic equation with one solution after 100 attempts.')
	const b = -2 * a * numerator / denominator
	const c = a * (numerator / denominator) ** 2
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
	const solutions = solution.getSingular().map(solution => solution.removeTrivial().combine())
	const numSolutions = solutions.length
	const [ans1] = solutions
	const equationsSubstituted = equation.substitute({ [variables.x.toString()]: ans1 })
	return { ...parameters, variables, equation, solutionFull, rootFull, DFull, D, solutionHalfSimplified, solution, solutions, numSolutions, equationsSubstituted, ans1 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
