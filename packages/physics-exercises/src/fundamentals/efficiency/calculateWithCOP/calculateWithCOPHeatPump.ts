import { randomNumber } from '@step-wise/js-utils'
import { type Quantity, getRandomQuantity } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

import { gradeCOP } from './grading.ts'

// Metadata.
const metadata = { skill: 'calculateWithCOP' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { Pe: Quantity, Pin: Quantity }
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

// Solution.
type ExerciseSolution = { Pout: Quantity, COP: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { Pe, Pin } }: CallbackData['getSolution']) {
	return {
		Pout: Pin.add(Pe, true),
		COP: Pin.add(Pe).divide(Pe).setUnit('').setSignificantDigits(2),
	}
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		COP: (answer, expected) => gradeCOP(answer, expected, -1),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
