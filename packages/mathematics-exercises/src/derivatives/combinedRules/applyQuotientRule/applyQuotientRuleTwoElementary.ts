import { sample, randomInteger } from '@step-wise/js-utils'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { getRandomElementaryFunctions, gradeCombinedRule as gradeInput } from '../../tools/index.ts'

// Metadata.
const metadata = {
	skill: 'applyQuotientRule',
	...createStepExerciseMetadata([['lookUpElementaryDerivative', 'lookUpElementaryDerivative'], undefined]),
	weight: 2,
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 't']
function generateParameters() {
	const x = sample(variableSet)
	const [fRaw, g] = getRandomElementaryFunctions(2, false, false, true, false).map(func => func.substitute('x', x))
	const c = randomInteger(-12, 12, { exclude: [0] })
	const f = fRaw.multiplyLeft(c).cancel()
	return { f, g }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { f, g } = parameters
	const x = f.collectVariables()[0]
	const h = f.divide(g).removeTrivial()
	const fDerivative = f.differentiate().combine()
	const gDerivative = g.differentiate().combine()
	const derivativeRaw = fDerivative.multiply(g).subtract(f.multiply(gDerivative)).divide(g.toPower(2)).flatten()
	const derivative = derivativeRaw.normalize([], ['cancelPolynomialFactors', 'expandPowersOfSums']).format()
	return { ...parameters, x, h, fDerivative, gDerivative, derivativeRaw, derivative }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
