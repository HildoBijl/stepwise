import { sample, randomInteger, randomBoolean } from '@step-wise/js-utils'
import { asEquation, equationComparisons } from '@step-wise/cas'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'
import { selectExpressionParameters } from '#generationTools'

import { gradeMovedFactor } from './grading.ts'

// ax = b => x = b/a.

// Metadata.
const metadata = {
	skill: 'moveEquationFactor',
	...createStepExerciseMetadata(['multiplyBothEquationSides', 'cancelFractionFactors']),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 'z']
const usedVariables = ['x']
const constants = ['a', 'b']
function generateParameters() {
	const a = randomInteger(-8, 8, { exclude: [-1, 0, 1] })
	const b = randomInteger(-8, 8, { exclude: [-1, 0, 1, a, -a] })
	return {
		x: sample(variableSet),
		a, b,
		switchSides: randomBoolean(), // Do we switch equation sides?
	}
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const variables = selectExpressionParameters(parameters, usedVariables, constants)
	const factor = variables.a
	const baseEquation = asEquation('a*x=b')
	const equation = (parameters.switchSides ? baseEquation.switchSides() : baseEquation.self()).substitute(variables).removeTrivial()
	const bothSidesChanged = equation.divide(factor)
	const ans = parameters.switchSides ? bothSidesChanged.mapRight(side => side.cancel()) : bothSidesChanged.mapLeft(side => side.cancel())
	const ansCleaned = ans.cancel()
	const isFurtherSimplificationPossible = !equationComparisons.areEqualExceptOrder(ans, ansCleaned)
	return { ...parameters, variables, factor, equation, bothSidesChanged, ans, ansCleaned, isFurtherSimplificationPossible }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput: gradeMovedFactor })
