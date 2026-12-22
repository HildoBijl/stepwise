import { sample, randomInteger } from '@step-wise/js-utils'
import { getRandomExponentialQuantity } from '@step-wise/physics-core'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Type 0: from (c/d/.)m^3 to liter.
// Type 1: from (c/d/.)m^3 to SI (so m^3: which it may already be in).
// Type 2: from liter to m^3.
// Type 3: from liter to SI (so m^3).

// Metadata.
const metadata = { skill: 'calculateWithVolume' } satisfies MonoExerciseMetadata

// Parameters.
function generateParameters() {
	let V = getRandomExponentialQuantity({
		min: 1e-5,
		max: 1e2,
		significantDigits: randomInteger(2, 3),
		unit: 'm^3',
	})
	const type = randomInteger(0, 3)
	if (type < 2) {
		const prefix = sample(['', 'd', 'c'])
		V = V.setUnit(`${prefix}m^3`)
	} else {
		V = V.setUnit('l')
	}
	return { V, type }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const V = parameters.V.simplify()
	return { ...parameters, ans: parameters.type === 0 ? V.setUnit('l') : V }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradeQuantity(answer, expected, { requireStandardUnits: data.parameters.type === 1 || data.parameters.type === 3, value: { relativeTolerance: 0.001, significantDigitTolerance: 0 }, unit: { target: 'unchanged', checkSize: true } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
