import { randomInteger } from '@step-wise/js-utils'
import { interpolateTable } from '@step-wise/interpolation'
import type { Quantity } from '@step-wise/physics-core'
import { saturatedSteamPropertiesByPressure } from '@step-wise/physics-data'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'lookUpSteamProperties' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { p: Quantity, type: number }
function generateParameters() {
	const pressureRange = saturatedSteamPropertiesByPressure.inputAxes[0]
	const p = pressureRange[randomInteger(0, Math.min(25, pressureRange.length))]
	const type = randomInteger(1, 2)
	return { p, type }
}

// Solution.
type ExerciseSolution = { p: Quantity, type: number, T: Quantity, h: Quantity, s: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { p, type } }: CallbackData['getSolution']) {
	const T = interpolateTable(p, saturatedSteamPropertiesByPressure, 'boilingTemperature')
	const h = interpolateTable(p, saturatedSteamPropertiesByPressure, type === 1 ? 'enthalpyLiquid' : 'enthalpyVapor')
	const s = interpolateTable(p, saturatedSteamPropertiesByPressure, type === 1 ? 'entropyLiquid' : 'entropyVapor')
	return { p, type, T, h, s }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		T: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001 } }),
		h: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001 } }),
		s: (answer, expected) => gradeQuantity(answer, expected, { value: { relativeTolerance: 0.001 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
