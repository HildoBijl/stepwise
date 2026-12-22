import { randomInteger } from '@step-wise/js-utils'
import { interpolateTable } from '@step-wise/interpolation'
import type { Quantity } from '@step-wise/physics-core'
import { saturatedSteamPropertiesByTemperature } from '@step-wise/physics-data'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'lookUpSteamProperties' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { T: Quantity, type: number }
function generateParameters() {
	const temperatureRange = saturatedSteamPropertiesByTemperature.inputAxes[0]
	const T = temperatureRange[randomInteger(0, Math.min(25, temperatureRange.length))]
	const type = randomInteger(1, 2)
	return { T, type }
}

// Solution.
type ExerciseSolution = { T: Quantity, type: number, p: Quantity, h: Quantity, s: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { T, type } }: CallbackData['getSolution']) {
	const p = interpolateTable(T, saturatedSteamPropertiesByTemperature, 'boilingPressure')
	const h = interpolateTable(T, saturatedSteamPropertiesByTemperature, type === 1 ? 'enthalpyLiquid' : 'enthalpyVapor')
	const s = interpolateTable(T, saturatedSteamPropertiesByTemperature, type === 1 ? 'entropyLiquid' : 'entropyVapor')
	return { T, type, p, h, s }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		p: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001 } }),
		h: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001 } }),
		s: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
