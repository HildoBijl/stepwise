import { sample, randomInteger } from '@step-wise/js-utils'
import type { GetSolutionData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { getRandomElementaryFunctions, gradeCombinedRule as gradeInput } from '../../tools/index.ts'

// Metadata.
const metadata = {
	skill: 'applyChainRule',
	...createStepExerciseMetadata([['lookUpElementaryDerivative', 'findBasicDerivative'], undefined]),
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 't']
function generateParameters() {
	const x = sample(variableSet)
	const [f, g1, g2] = getRandomElementaryFunctions(3, false, false, false, false).map(func => func.substitute('x', x))
	const c = randomInteger(-12, 12, { exclude: [0] })
	return { f, c, g1, g2 }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { f, c, g1, g2 } = parameters
	const x = f.collectVariables()[0]
	const g = g1.add(g2.multiplyLeft(c)).removeTrivial()
	const h = f.substitute(x, g).removeTrivial()
	const fDerivative = f.differentiate().combine()
	const gDerivative = g.differentiate().combine()
	const derivativeRaw = fDerivative.substitute(x, g).multiply(gDerivative).flatten()
	const derivative = derivativeRaw.normalize([], ['cancelPolynomialFactors', 'expandPowersOfSums']).format()
	return { ...parameters, x, g, h, fDerivative, gDerivative, derivativeRaw, derivative }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
