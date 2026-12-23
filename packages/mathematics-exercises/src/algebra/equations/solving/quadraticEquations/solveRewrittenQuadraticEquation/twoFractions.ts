import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { gcd } from '@step-wise/math-tools'
import { asExpression, asEquation } from '@step-wise/cas'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeInput } from './grading.ts'

// a/(x+b) + c = d/(x+e).

// Metadata.
const metadata = {
	skill: 'solveRewrittenQuadraticEquation',
	...createStepExerciseMetadata(['bringEquationToStandardForm', 'solveQuadraticEquation']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x'] as const
const constants = ['a', 'b', 'c', 'd', 'e'] as const

const getParameters = (example: boolean): [number, number, number, number, number] => {
	const a = randomInteger(example ? 2 : -8, 8, { exclude: [-1, 0, 1] })
	const b = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	const c = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	const d = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	const e = randomInteger(example ? 2 : -8, 8, { exclude: [-1, 0, 1, b] })
	return [a, b, c, d, e]
}

const getCoefficients = ([a, b, c, d, e]: [number, number, number, number, number], flip: boolean): number[] => {
	const coefficients = [c, a + c * (b + e) - d, c * b * e + a * e - d * b]
	return flip ? coefficients.map(value => -value) : coefficients
}
function generateParameters({ example }: GenerateExerciseParametersInput) {
	// Set up general parameters parameters.
	const x = sample(variableSet)
	const zeroSolutions = sample([true, false, false, false, false]) // Only have zero solutions in a small part of the cases.
	const flip = example ? false : randomBoolean()

	// Set up parameters for the equation. Ensure that the number of solutions (zero or non-zero) matches the desired setting.
	const hasZeroSolutions = (parameters: [number, number, number, number, number]) => {
		const [p, q, r] = getCoefficients(parameters, flip)
		return q ** 2 - 4 * p * r < 0
	}
	let parameters: ReturnType<typeof getParameters> | undefined
	for (let attempt = 0; attempt < 100; attempt++) {
		parameters = getParameters(example)
		if (zeroSolutions === hasZeroSolutions(parameters)) break
	}
	if (!parameters || zeroSolutions !== hasZeroSolutions(parameters)) throw new Error('Failed to generate rewritten quadratic-equation parameters with the requested solution count after 100 attempts.')

	// All done. Return the parameters.
	const [a, b, c, d, e] = parameters
	return { a, b, c, d, e, x, flip }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	// Assemble the equation.
	const { a, b, c, d, e, flip } = parameters
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const equationBase = asEquation('a/(x+b) + c = d/(x+e)', { interpretEAsConstant: false }).substitute(variables).removeTrivial()
	const equation = flip ? equationBase.switchSides() : equationBase.self()

	// Bring the equation into standard form.
	const multipliedBase = asEquation('a*(x+e) + c*(x+b)*(x+e) = d*(x+b)', { interpretEAsConstant: false }).substitute(variables).removeTrivial()
	const multiplied = flip ? multipliedBase.switchSides() : multipliedBase.self()
	const expanded = multiplied.cancel(['expandProductsOfSums', 'expandPowersOfSums', 'combineLikeFactors'], ['combineNumbersInSums', 'combineLikeTerms']).mapExpressions(term => term.isPower() ? term.combine() : term) // Expand brackets while not merging number terms. Then only merge number terms in powers (turning x^(1+1) into x^2 and 3^(1+1) into 3^2) and then finalize cleaning.
	const merged = expanded.combine(['sortSums'])
	const moved = merged.subtract(merged.right).combine(['sortSums'])

	// Find out how to adjust the equation in the end.
	const coefficients = getCoefficients([a, b, c, d, e], flip)
	let divisor = gcd(...coefficients)
	if (Math.sign(divisor) !== Math.sign(coefficients[0])) divisor *= -1
	const standardForm = moved.divide(divisor).combine(['splitFractions'], ['combineSumFractions']).removeTrivial(['factorCommonNumericTerms'])

	// Solve the equation in standard form.
	const [p, q, r] = coefficients.map(coefficient => coefficient / divisor)
	const solutionFull = asExpression('(-q±sqrt(q^2-4*p*r))/(2p)').substitute({ p, q, r }).removeTrivial()
	const rootFull = solutionFull.find(term => term.isSqrt())
	const DFull = asExpression('q^2-4*p*r').substitute({ p, q, r }).removeTrivial()
	const D = DFull.combine()
	const hasRealSolutions = !(D.isNumeric() && D.toNumber() < 0)
	const solutionHalfSimplified = asExpression('(-q±sqrt(D))/(2p)').substitute({ p, q, r, D }).removeTrivial(['combineNumbersInProducts'], ['simplifyZeroRadicandRoots'])
	const solution = hasRealSolutions ? solutionFull.combine() : solutionHalfSimplified
	const solutionsSplit = hasRealSolutions ? solution.getSingular().map(solution => solution.removeTrivial()) : []
	const solutions = solutionsSplit.map(solution => solution.normalize().format())
	const numSolutions = solutions.length
	const equationsSubstituted = solutions.map(solution => equation.substitute({ [variables.x.toString()]: solution }))
	const [ans1, ans2] = solutions

	// Return all calculated parameters.
	return { ...parameters, variables, equation, multiplied, expanded, merged, moved, coefficients, divisor, standardForm, p, q, r, solutionFull, rootFull, DFull, D, solutionHalfSimplified, solution, solutionsSplit, solutions, numSolutions, equationsSubstituted, ans1, ans2 }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
