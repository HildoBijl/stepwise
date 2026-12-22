import { sample, randomInteger } from '@step-wise/js-utils'
import { type Quantity, getRandomExponentialQuantity } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Type 0: from (mu/m/./M)g to kg.
// Type 1: from (mu/m/./M)g to SI (so kg: which it may already be in).
// Type 2: from kg to (mu/m/./M)g.

// Metadata.
const metadata = { skill: 'calculateWithMass' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { m: Quantity, type: number, prefix: string }
function generateParameters() {
	const type = randomInteger(0, 2)
	const prefix = sample(['mu', 'm', '', 'M'])
	let m = getRandomExponentialQuantity({
		min: 1e-1,
		max: 1e3,
		significantDigits: randomInteger(2, 3),
		unit: `${prefix}g`,
	})
	if (type === 2) m = m.setUnit('kg')
	return { m, type, prefix }
}

// Solution.
type ExerciseSolution = { m: Quantity, type: number, prefix: string, ans: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters }: CallbackData['getSolution']) {
	return { ...parameters, ans: parameters.type === 2 ? parameters.m.setUnit(`${parameters.prefix}g`) : parameters.m.setUnit('kg') }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradeQuantity(answer, expected, { requireStandardUnits: data.parameters.type === 1, value: { relativeTolerance: 0.001, significantDigitTolerance: 0 }, unit: { target: 'unchanged', checkSize: true } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
