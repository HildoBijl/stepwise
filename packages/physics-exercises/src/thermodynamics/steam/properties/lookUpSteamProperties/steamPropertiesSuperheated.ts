import { randomInteger } from '@step-wise/js-utils'
import { interpolateTable } from '@step-wise/interpolation'
import { superheatedSteamProperties } from '@step-wise/physics-data'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'lookUpSteamProperties', weight: 2 } satisfies MonoExerciseMetadata

// Parameters.
function generateParameters() {
	const pressureRange = superheatedSteamProperties.inputAxes[0]
	const p = pressureRange[randomInteger(3, Math.min(20, pressureRange.length))]
	const temperatureRange = superheatedSteamProperties.inputAxes[1]
	const T = temperatureRange[randomInteger(6, Math.min(24, temperatureRange.length))]
	return { p, T }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { p, T } }: GetSolutionData<ExerciseParameters>) {
	// The parameters select existing entries in the steam table.
	const h = interpolateTable([p, T], superheatedSteamProperties, 'enthalpy')!
	const s = interpolateTable([p, T], superheatedSteamProperties, 'entropy')!
	return { p, T, h, s }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		h: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001 } }),
		s: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
