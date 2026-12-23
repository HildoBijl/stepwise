import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { asEquation, equationComparisons } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeMovedFactor } from './grading.ts'

// a = b/(cx) => a[..] = b/[..].

// Metadata.
const metadata = {
	skill: 'moveEquationFactor',
	...createStepExerciseMetadata(['multiplyBothEquationSides', 'cancelFractionFactors']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b', 'c']
function generateParameters() {
	const a = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	const b = randomInteger(-8, 8, { exclude: [-1, 0, 1, a, -a] })
	const c = randomInteger(-8, 8, { exclude: [-1, 0, 1, a, -a, b, -b] })
	return {
		x: sample(variableSet),
		a, b, c,
		switchSides: randomBoolean(), // Do we switch equation sides?
		type: randomInteger(0, 2), // 0 is move c, 1 is move x, 2 is move c and x together.
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const factor = [variables.c, variables.x, variables.c.multiply(variables.x)][parameters.type].removeTrivial()
	const baseEquation = asEquation('a=b/(c*x)')
	const equation = (parameters.switchSides ? baseEquation.switchSides() : baseEquation.self()).substitute(variables).removeTrivial()
	const bothSidesChanged = equation.multiply(factor).removeTrivial(['combineProductFractions'], ['combineMinusSignsInProducts', 'combinePlusMinusSignsInProducts'])
	const ans = parameters.switchSides ? bothSidesChanged.mapLeft(side => side.removeTrivial(['combineMinusSignsInFractions', 'cancelFractionFactors'])) : bothSidesChanged.mapRight(side => side.removeTrivial(['combineMinusSignsInFractions', 'cancelFractionFactors']))
	const ansCleaned = ans.normalize()
	const isFurtherSimplificationPossible = !equationComparisons.areEqualExceptOrder(ans, ansCleaned)
	return { ...parameters, variables, factor, equation, bothSidesChanged, ans, ansCleaned, isFurtherSimplificationPossible }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeMovedFactor })
