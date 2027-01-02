import { randomInteger } from '@step-wise/js-utils'
import { gradeFields } from '@step-wise/grading'
import type { GetSolutionData, StepExerciseMetadata, StepExerciseCallbackData } from '@step-wise/input-exercises'
import { getRandomPrecisionNumber, getRandomQuantity } from '@step-wise/physics-core'
import { gradeQuantity, gradePrecisionNumber } from '@step-wise/physics-grading'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

import { gradeCalculatedQuantity } from '../../grading.ts'

// Metadata.
const metadata = {
	skill: 'linearInterpolation',
	...createStepExerciseMetadata(['solveLinearEquation', 'solveLinearEquation']),
} satisfies StepExerciseMetadata

// Parameters.
function generateParameters() {
	const type = randomInteger(1, 2)
	const h1 = getRandomQuantity({ min: 80, max: 110, unit: 'cm', decimals: 0 })
	const h2 = getRandomQuantity({ min: 130, max: 160, unit: 'cm', decimals: 0 })
	const BMI1 = getRandomQuantity({ min: 15, max: 18, unit: 'kg/m^2' })
	const BMI2 = getRandomQuantity({ min: 17, max: 20, unit: 'kg/m^2' })
	const W1 = BMI1.multiply(h1.toPower(2)).setUnit('kg').setDecimals(0).roundToPrecision()
	const W2 = BMI2.multiply(h2.toPower(2)).setUnit('kg').setDecimals(0).roundToPrecision()
	const x = getRandomPrecisionNumber({ min: 0.1, max: 0.9 })

	if (type === 1) {
		const h = h1.add(h2.subtract(h1).multiply(x)).roundToPrecision()
		return { type, h1, h2, W1, W2, h }
	}
	const W = W1.add(W2.subtract(W1).multiply(x)).roundToPrecision()
	return { type, h1, h2, W1, W2, W }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	let { type, h1, h2, W1, W2, h, W } = parameters
	let x
	if (type === 1) {
		x = h!.subtract(h1).divide(h2.subtract(h1)).value
		W = W1.add(W2.subtract(W1).multiply(x)).roundToPrecision()
	} else {
		x = W!.subtract(W1).divide(W2.subtract(W1)).value
		h = h1.add(h2.subtract(h1).multiply(x)).roundToPrecision()
	}
	return { type, h1, h2, W1, W2, x, h: h!, W: W! }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { x: (answer, expected) => gradePrecisionNumber(answer, expected, { absoluteTolerance: 0.005, significantDigitTolerance: 1 }) })
		default: return data.parameters.type === 1 ? gradeFields(data, { W: gradeCalculatedQuantity }) : gradeFields(data, { h: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
