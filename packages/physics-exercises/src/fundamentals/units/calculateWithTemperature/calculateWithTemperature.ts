import { randomInteger } from '@step-wise/js-utils'
import { type Quantity, getRandomQuantity } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Type 0: from K to °C.
// Type 1: from K to SI (so K: which it already is in).
// Type 2: from °C to K.
// Type 3: from °C to SI (so K).

// Metadata.
const metadata = { skill: 'calculateWithTemperature' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { T: Quantity, type: number }
function generateParameters() {
	const type = randomInteger(0, 3)
	let T = getRandomQuantity({
		min: 0,
		max: 1000,
		decimals: randomInteger(0, 1),
		unit: 'K',
	})
	if (type >= 2) T = T.setUnit('degC').roundToPrecision()
	return { T, type }
}

// Solution.
type ExerciseSolution = { T: Quantity, type: number, ans: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters }: CallbackData['getSolution']) {
	const T = parameters.T.simplify()
	return { ...parameters, ans: parameters.type === 0 ? T.setUnit('degC') : T }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradeQuantity(answer, expected, { requireStandardUnits: data.parameters.type === 1 || data.parameters.type === 3, value: { absoluteTolerance: 0.7, significantDigitTolerance: 1 }, unit: { target: 'unchanged', checkSize: true } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
