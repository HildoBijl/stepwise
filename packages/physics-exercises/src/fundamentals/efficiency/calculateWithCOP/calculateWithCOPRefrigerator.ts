import { randomNumber } from '@step-wise/js-utils'
import { getRandomQuantity } from '@step-wise/physics-core'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

import { gradeCOP } from './grading.ts'

// Metadata.
const metadata = { skill: 'calculateWithCOP' } satisfies MonoExerciseMetadata

// Parameters.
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
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { Ee, Eout } }: GetSolutionData<ExerciseParameters>) {
	return {
		Ef: Eout.subtract(Ee, true),
		epsilon: Eout.subtract(Ee).divide(Ee).setUnit('').setSignificantDigits(2),
	}
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		epsilon: (answer, expected) => gradeCOP(answer, expected, 1),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
