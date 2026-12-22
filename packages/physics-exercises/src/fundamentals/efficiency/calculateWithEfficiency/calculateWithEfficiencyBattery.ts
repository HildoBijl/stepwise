import { getRandomQuantity } from '@step-wise/physics-core'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

import { gradeEfficiency } from './grading.ts'

// Metadata.
const metadata = { skill: 'calculateWithEfficiency' } satisfies MonoExerciseMetadata

// Parameters.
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
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { E, Ein } }: GetSolutionData<ExerciseParameters>) {
	return { eta: E.divide(Ein).setUnit('') }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		eta: gradeEfficiency,
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
