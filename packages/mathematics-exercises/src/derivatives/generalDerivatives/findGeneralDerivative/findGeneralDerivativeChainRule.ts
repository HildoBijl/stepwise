import { sample, randomInteger } from '@step-wise/js-utils'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseCallbackData, StepExerciseMetadata } from '@step-wise/input-exercises'

import { buildStepExercise, createStepExerciseMetadata } from '#mathematicsExerciseBuilding'

import { getRandomElementaryFunctions, gradeDerivative, gradeDerivativePart } from '../../tools/index.ts'

// Metadata.
const metadata = {
	skill: 'findGeneralDerivative',
	...createStepExerciseMetadata([undefined, undefined, 'applyChainRule']),
	weight: 4,
} satisfies StepExerciseMetadata

// Parameters.
const variableSet = ['x', 'y', 't']
function generateParameters() {
	const x = sample(variableSet)
	const [fRaw, g] = getRandomElementaryFunctions(2, false, false, false).map(func => func.substitute('x', x))
	const c = randomInteger(-12, 12, { exclude: [0] })
	return { c, fRaw, g }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { c, fRaw, g } = parameters
	const method = 2
	const f = fRaw.multiplyLeft(c).cancel()
	const x = f.collectVariables()[0]
	const h = f.substitute(x, g).flatten()
	const fDerivative = f.differentiate().combine()
	const gDerivative = g.differentiate().combine()
	const derivativeRaw = fDerivative.substitute(x, g).multiply(gDerivative)
	const derivative = derivativeRaw.normalize([], ['cancelPolynomialFactors', 'expandPowersOfSums']).format()
	return { ...parameters, method, x, f, h, fDerivative, gDerivative, derivativeRaw, derivative }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { method: gradeMultipleChoice })
		case 2: return gradeFields(data, { f: gradeDerivativePart, g: gradeDerivativePart })
		default: return gradeFields(data, { derivative: (answer, expected) => gradeDerivative(answer, expected, data.solution!.h, data.solution!.derivativeRaw) })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
