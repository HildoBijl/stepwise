import { randomInteger } from '@step-wise/js-utils'
import { getRandomQuantity } from '@step-wise/physics-core'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Type 0: from K to °C.
// Type 1: from K to SI (so K: which it already is in).
// Type 2: from °C to K.
// Type 3: from °C to SI (so K).

// Metadata.
const metadata = { skill: 'calculateWithTemperature' } satisfies MonoExerciseMetadata

// Parameters.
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
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters }: GetSolutionData<ExerciseParameters>) {
	const T = parameters.T.simplify()
	return { ...parameters, ans: parameters.type === 0 ? T.setUnit('degC') : T }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		ans: (answer, expected) => gradeQuantity(answer, expected, { requireStandardUnits: data.parameters.type === 1 || data.parameters.type === 3, value: { absoluteTolerance: 0.7, significantDigitTolerance: 1 }, unit: { target: 'unchanged', checkSize: true } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
