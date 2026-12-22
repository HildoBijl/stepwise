import { type Quantity, getRandomQuantity } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'calculateWithSpecificQuantities' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { rho: Quantity }
function generateParameters() {
	const rho = getRandomQuantity({ min: 0.4, max: 1.2, unit: 'kg/m^3', significantDigits: 2 })
	return { rho }
}

// Solution.
type ExerciseSolution = { v: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { rho } }: CallbackData['getSolution']) {
	return { v: rho.invert() }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		v: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
