import { sample, randomInteger } from '@step-wise/js-utils'
import { and } from '@step-wise/skill-setup'
import { asExpression, asEquation } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeNonIntegerSolutions } from './grading.ts'

// a*x^2+b*x+c=0

// Metadata.
const metadata = {
	skill: 'solveQuadraticEquation',
	weight: 3,
	...createStepExerciseMetadata(['substituteANumber', 'substituteANumber', 'calculateSumOfProducts', undefined, and('simplifyFraction', 'simplifyRoot')]),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x'] as const
const constants = ['a', 'b', 'c'] as const
function generateParameters() {
	let a = 0, b = 0, c = 0
	for (let attempt = 0; attempt < 100; attempt++) {
		a = randomInteger(-6, 6, { exclude: [0] })
		b = randomInteger(-12, 12)
		c = randomInteger(-40, 40)
		const discriminant = b ** 2 - 4 * a * c
		if (discriminant > 0 && !Number.isInteger(Math.sqrt(discriminant))) break
	}
	const discriminant = b ** 2 - 4 * a * c
	if (discriminant <= 0 || Number.isInteger(Math.sqrt(discriminant))) throw new Error('Failed to generate a quadratic equation with two non-integer solutions after 100 attempts.')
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
	const solutions = solutionsSplit.map(solution => solution.normalize().format())
	const numSolutions = solutions.length
	const equationsSubstituted = solutions.map(solution => equation.substitute({ [variables.x.toString()]: solution }))
	const [ans1, ans2] = solutions
	return { ...parameters, variables, equation, solutionFull, rootFull, DFull, D, solutionHalfSimplified, solution, solutionsSplit, solutions, numSolutions, equationsSubstituted, ans1, ans2 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeNonIntegerSolutions })
