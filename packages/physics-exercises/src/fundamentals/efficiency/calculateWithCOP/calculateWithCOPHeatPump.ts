import { randomNumber } from '@step-wise/js-utils'
import { getRandomQuantity } from '@step-wise/physics-core'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

import { gradeCOP } from './grading.ts'

// Metadata.
const metadata = { skill: 'calculateWithCOP' } satisfies MonoExerciseMetadata

// Parameters.
function generateParameters() {
	const Pe = getRandomQuantity({
		min: 8,
		max: 15,
		significantDigits: 2,
		unit: 'kW',
	})
	const COP = randomNumber(3, 5)
	const Pin = Pe.multiply(COP - 1).roundToPrecision()
	return { Pe, Pin }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { Pe, Pin } }: GetSolutionData<ExerciseParameters>) {
	return {
		Pout: Pin.add(Pe, true),
		COP: Pin.add(Pe).divide(Pe).setUnit('').setSignificantDigits(2),
	}
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		COP: (answer, expected) => gradeCOP(answer, expected, -1),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
