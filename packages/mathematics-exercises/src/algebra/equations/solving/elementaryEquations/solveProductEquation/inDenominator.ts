import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { gcd } from '@step-wise/math-tools'
import { asEquation, expressionComparisons } from '@step-wise/cas'
import type { GenerateExerciseParametersInput } from '@step-wise/exercise-definition'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeDenominator } from '../grading.ts'

// a/b = c/(d*x).

// Metadata.
const metadata = {
	skill: 'solveProductEquation',
	...createStepExerciseMetadata(['moveEquationFactor', 'moveEquationFactor', 'simplifyFraction', 'checkEquationSolution']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x'] as const
const constants = ['a', 'b', 'c', 'd'] as const
function generateParameters({ example }: GenerateExerciseParametersInput) {
	const a = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	const b = example ? 1 : randomInteger(-8, 8, { exclude: [-1, 0, 1, a, -a] })
	const c = randomInteger(-8, 8, { exclude: [-1, 0, 1, a, -a, b, -b] })
	const d = example ? 1 : randomInteger(-8, 8, { exclude: [-1, 0, 1, a, -a, b, -b, c, -c] })
	return {
		x: sample(variableSet),
		a, b, c, d,
		switchSides: randomBoolean(), // Do we switch equation sides?
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
const { areEqualExceptOrder } = expressionComparisons
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { switchSides } = parameters
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const baseEquation = asEquation('a/b=c/(dx)').substitute(variables).removeTrivial()
	const equation = switchSides ? baseEquation.switchSides() : baseEquation.self()
	const baseMoved = asEquation('ax/b=c/d').substitute(variables).removeTrivial()
	const moved = switchSides ? baseMoved.switchSides() : baseMoved.self()
	const baseIsolated = asEquation('x = (cb)/(da)').substitute(variables).flatten()
	const isolated = switchSides ? baseIsolated.switchSides() : baseIsolated.self()
	const isolatedSolution = switchSides ? isolated.left : isolated.right
	const isolatedSolutionSimplified = isolatedSolution.mergeNumbers(['combineMinusSignsInFractions'], ['combineNumbersInFractions'])
	const fractionGcd = gcd(isolatedSolutionSimplified.numerator.toNumber(), isolatedSolutionSimplified.denominator.toNumber())
	const canSimplifyFraction = fractionGcd !== 1
	const ans = isolatedSolution.normalize()
	const equationWithSolution = equation.substitute({ [parameters.x]: ans })
	const checkLeft = equationWithSolution.left.normalize()
	const checkRight = equationWithSolution.right.normalize()
	const canNumberSideBeSimplified = !areEqualExceptOrder(switchSides ? equationWithSolution.right : equationWithSolution.left, switchSides ? checkRight : checkLeft)
	return { ...parameters, variables, equation, moved, isolated, isolatedSolution, isolatedSolutionSimplified, fractionGcd, canSimplifyFraction, ans, equationWithSolution, checkLeft, checkRight, canNumberSideBeSimplified }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeDenominator })
