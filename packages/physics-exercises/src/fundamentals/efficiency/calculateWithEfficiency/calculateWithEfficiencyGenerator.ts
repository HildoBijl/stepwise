import { type Quantity, getRandomQuantity } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

import { gradeEfficiency } from './grading.ts'

// Metadata.
const metadata = { skill: 'calculateWithEfficiency' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { P: Quantity, Pin: Quantity }
function generateParameters() {
	const P = getRandomQuantity({
		min: 2.5,
		max: 20,
		significantDigits: 2,
		unit: 'kW',
	})
	const eta = getRandomQuantity({
		min: 0.10,
		max: 0.30,
		significantDigits: 2,
		unit: '',
	})
	const Pin = P.divide(eta).roundToPrecision()
	return { P, Pin }
}

// Solution.
type ExerciseSolution = { eta: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { P, Pin } }: CallbackData['getSolution']) {
	return { eta: P.divide(Pin).setUnit('') }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		eta: gradeEfficiency,
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
