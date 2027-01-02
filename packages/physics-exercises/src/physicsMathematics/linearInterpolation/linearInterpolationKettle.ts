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
	const T1 = getRandomQuantity({ min: 20, max: 40, unit: 'degC', decimals: 0 })
	const T2 = getRandomQuantity({ min: 80, max: 100, unit: 'degC', decimals: 0 })
	const t1 = getRandomQuantity({ min: 10, max: 30, unit: 's', decimals: 0 })
	const t2 = getRandomQuantity({ min: 80, max: 160, unit: 's', decimals: 0 })
	const x = getRandomPrecisionNumber({ min: 0.1, max: 0.9 })

	if (type === 1) {
		const T = T1.add(T2.subtract(T1).multiply(x)).roundToPrecision()
		return { type, T1, T2, t1, t2, T }
	}
	const t = t1.add(t2.subtract(t1).multiply(x)).roundToPrecision()
	return { type, T1, T2, t1, t2, t }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	let { type, T1, T2, t1, t2, T, t } = parameters
	let x
	if (type === 1) {
		x = T!.subtract(T1).divide(T2.subtract(T1)).value
		t = t1.add(t2.subtract(t1).multiply(x)).roundToPrecision()
	} else {
		x = t!.subtract(t1).divide(t2.subtract(t1)).value
		T = T1.add(T2.subtract(T1).multiply(x)).roundToPrecision()
	}
	return { type, T1, T2, t1, t2, x, T: T!, t: t! }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = StepExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput'], step: number) {
	switch (step) {
		case 1: return gradeFields(data, { x: (answer, expected) => gradePrecisionNumber(answer, expected, { absoluteTolerance: 0.005, significantDigitTolerance: 1 }) })
		default: return data.parameters.type === 1 ? gradeFields(data, { t: gradeCalculatedQuantity }) : gradeFields(data, { T: gradeCalculatedQuantity })
	}
}

// Build.
export default buildStepExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
