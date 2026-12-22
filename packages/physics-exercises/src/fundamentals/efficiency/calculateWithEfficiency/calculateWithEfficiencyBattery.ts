import { type Quantity, getRandomQuantity } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

import { gradeEfficiency } from './grading.ts'

// Metadata.
const metadata = { skill: 'calculateWithEfficiency' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { E: Quantity, Ein: Quantity }
function generateParameters() {
	const E = getRandomQuantity({
		min: 15,
		max: 60,
		decimals: 0,
		unit: 'kWh',
	}).setSignificantDigits(3).roundToPrecision()
	const eta = getRandomQuantity({
		min: 0.915,
		max: 0.995,
		significantDigits: 3,
		unit: '',
	})
	const Ein = E.divide(eta).roundToPrecision()
	return { E, Ein }
}

// Solution.
type ExerciseSolution = { eta: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { E, Ein } }: CallbackData['getSolution']) {
	return { eta: E.divide(Ein).setUnit('') }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		eta: gradeEfficiency,
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
