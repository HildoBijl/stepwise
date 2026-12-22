import { randomInteger } from '@step-wise/js-utils'
import { interpolateTable } from '@step-wise/interpolation'
import { saturatedSteamPropertiesByTemperature } from '@step-wise/physics-data'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'lookUpSteamProperties' } satisfies MonoExerciseMetadata

// Parameters.
function generateParameters() {
	const temperatureRange = saturatedSteamPropertiesByTemperature.inputAxes[0]
	const T = temperatureRange[randomInteger(0, Math.min(25, temperatureRange.length))]
	const type = randomInteger(1, 2)
	return { T, type }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { T, type } }: GetSolutionData<ExerciseParameters>) {
	// The parameters select existing entries in the steam table.
	const p = interpolateTable(T, saturatedSteamPropertiesByTemperature, 'boilingPressure')!
	const h = interpolateTable(T, saturatedSteamPropertiesByTemperature, type === 1 ? 'enthalpyLiquid' : 'enthalpyVapor')!
	const s = interpolateTable(T, saturatedSteamPropertiesByTemperature, type === 1 ? 'entropyLiquid' : 'entropyVapor')!
	return { T, type, p, h, s }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		p: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001 } }),
		h: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001 } }),
		s: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
