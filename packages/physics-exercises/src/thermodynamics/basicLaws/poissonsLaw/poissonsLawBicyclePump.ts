import { randomNumber } from '@step-wise/js-utils'
import { gradeFields } from '@step-wise/grading'
import { gradeMultipleChoice } from '@step-wise/fundamental-grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { Quantity, getRandomPrecisionNumber, getRandomQuantity } from '@step-wise/physics-core'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeMatchingUnits } from './grading.ts'

import { gradeCalculatedQuantity } from '../../../grading.ts'

// Metadata.
const metadata = {
	version: 2,
	skill: 'poissonsLaw',
	...createStepExerciseMetadata([['calculateWithTemperature', 'calculateWithVolume'], undefined, 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	const n = getRandomPrecisionNumber({ min: 1.1, max: 1.3, decimals: 1 })
	const T1 = getRandomQuantity({ min: 5, max: 30, significantDigits: 2, unit: 'degC' })
	const V1 = getRandomQuantity({ min: 0.2, max: 1.2, significantDigits: 2, unit: 'l' })
	const pressureRatio = randomNumber(2, 5)
	const V2 = V1.multiply(Math.pow(pressureRatio, -1 / n.number)).roundToPrecision()
	return { n, T1, V1, V2 }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const { n, T1, V1, V2 } = parameters
	const T1s = T1.simplify()
	const V1s = V1
	const V2s = V2
	const eq = 1
	const T2 = T1s.multiply(V1.value.divide(V2.value).toPower(n.subtract(1)))
	return { ...parameters, n, T1s, T2, V1s, V2s, eq }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number, substep?: number) {
	switch (step) {
		case 1:
			switch (substep) {
				case 1: return gradeFields(data, { T1s: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 }, unit: { target: 'unchanged' } }) })
				case 2: return gradeMatchingUnits(data, 'V1s', 'V2s', { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 } })
			}
		case 2: return gradeFields(data, { eq: gradeMultipleChoice })
		default: return gradeFields(data, { T2: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
