import { type Quantity, getRandomQuantity } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'calculateWithSpecificQuantities' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { wt: Quantity, m: Quantity }
function generateParameters() {
	const wt = getRandomQuantity({ min: 600, max: 1200, unit: 'kJ/kg', decimals: -1 }).setDecimals(0)
	const m = getRandomQuantity({ min: 2, max: 10, unit: 'Mg', significantDigits: 2 })
	return { wt, m }
}

// Solution.
type ExerciseSolution = { wts: Quantity, ms: Quantity, Wt: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { wt, m } }: CallbackData['getSolution']) {
	const wts = wt.simplify()
	const ms = m.simplify()
	const Wt = wts.multiply(ms).setUnit('J')
	return { wts, ms, Wt }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		Wt: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
