import { randomInteger } from '@step-wise/js-utils'
import { type Quantity, getRandomExponentialQuantity } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Type 0: from Pa to bar.
// Type 1: from Pa to SI (so Pa: which it already is in).
// Type 2: from bar to Pa.
// Type 3: from bar to SI (so Pa).

// Metadata.
const metadata = { skill: 'calculateWithPressure' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { p: Quantity, type: number }
function generateParameters() {
	const type = randomInteger(0, 3)
	let p = getRandomExponentialQuantity({
		min: 1e3,
		max: 2e7,
		significantDigits: randomInteger(2, 3),
		unit: 'Pa',
	})
	if (type >= 2) p = p.setUnit('bar')
	return { p, type }
}

// Solution.
type ExerciseSolution = { p: Quantity, type: number, ans: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters }: CallbackData['getSolution']) {
	const p = parameters.p.simplify()
	return { ...parameters, ans: parameters.type === 0 ? p.setUnit('bar') : p }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradeQuantity(answer, expected, { requireStandardUnits: data.parameters.type === 1 || data.parameters.type === 3, value: { relativeTolerance: 0.001, significantDigitTolerance: 0 }, unit: { target: 'unchanged', checkSize: true } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
