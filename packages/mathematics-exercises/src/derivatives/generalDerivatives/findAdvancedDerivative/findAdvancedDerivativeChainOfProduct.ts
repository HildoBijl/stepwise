import { sample, randomInteger } from '@step-wise/js-utils'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { getRandomElementaryFunctions, gradeAdvancedDerivative as gradeInput } from '../../tools/index.ts'

// Metadata.
const metadata = {
	skill: 'findAdvancedDerivative',
	...createStepExerciseMetadata([undefined, undefined, ['applyProductRule', 'lookUpElementaryDerivative'], undefined]),
	weight: 3,
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 't']
function generateParameters() {
	const x = sample(variableSet)
	const [fRaw] = getRandomElementaryFunctions(1, false, false, false).map(func => func.substitute('x', x))
	const [g1, g2] = getRandomElementaryFunctions(2, false, false, false).map(func => func.substitute('x', x))
	const c = randomInteger(-12, 12, { exclude: [0] })
	return { c, fRaw, g1, g2 }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { c, fRaw, g1, g2 } = parameters
	const method = 2
	const f = fRaw.multiplyLeft(c).cancel()
	const g = g1.multiply(g2)
	const x = f.collectVariables()[0]
	const h = f.substitute(x, g).flatten()
	const fDerivative = f.differentiate().combine()
	const gDerivative = g.differentiate().combine()
	const derivativeRaw = fDerivative.substitute(x, g).multiply(gDerivative)
	const derivative = derivativeRaw.normalize([], ['cancelPolynomialFactors', 'expandPowersOfSums']).format()
	return { ...parameters, method, x, f, g, h, fDerivative, gDerivative, derivativeRaw, derivative }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
