import { sample, randomInteger } from '@step-wise/js-utils'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { getRandomElementaryFunctions, gradeCombinedRule as gradeInput } from '../../tools/index.ts'

// Metadata.
const metadata = {
	skill: 'applyQuotientRule',
	...createStepExerciseMetadata([['lookUpElementaryDerivative', 'findBasicDerivative'], undefined]),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 't']
function generateParameters() {
	const x = sample(variableSet)
	const [f1, f2, g] = getRandomElementaryFunctions(3, false, false, true, false).map(func => func.substitute('x', x))
	const c = randomInteger(-12, 12, { exclude: [0] })
	return { c, f1, f2, g }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { c, f1, f2, g } = parameters
	const x = g.collectVariables()[0]
	const f = f1.add(f2.multiplyLeft(c)).removeTrivial()
	const h = f.divide(g).removeTrivial()
	const fDerivative = f.differentiate().combine()
	const gDerivative = g.differentiate().combine()
	const derivativeRaw = fDerivative.multiply(g).subtract(f.multiply(gDerivative)).divide(g.toPower(2)).flatten()
	const derivative = derivativeRaw.normalize([], ['cancelPolynomialFactors', 'expandPowersOfSums']).format()
	return { ...parameters, x, f, h, fDerivative, gDerivative, derivativeRaw, derivative }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
