import { randomNumber } from '@step-wise/js-utils'
import { type Quantity, getRandomQuantity } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

import { gradeCOP } from './grading.ts'

// Metadata.
const metadata = { skill: 'calculateWithCOP' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { Ee: Quantity, Eout: Quantity }
function generateParameters() {
	const Ee = getRandomQuantity({
		min: 3,
		max: 8,
		significantDigits: 2,
		unit: 'MJ',
	})
	const epsilon = randomNumber(2, 4)
	const Eout = Ee.multiply(epsilon + 1).roundToPrecision()
	return { Ee, Eout }
}

// Solution.
type ExerciseSolution = { Ef: Quantity, epsilon: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { Ee, Eout } }: CallbackData['getSolution']) {
	return {
		Ef: Eout.subtract(Ee, true),
		epsilon: Eout.subtract(Ee).divide(Ee).setUnit('').setSignificantDigits(2),
	}
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		epsilon: (answer, expected) => gradeCOP(answer, expected, 1),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
