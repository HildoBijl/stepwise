import { first, last } from '@step-wise/js-utils'
import { interpolateTable } from '@step-wise/interpolation'
import { type Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { maximumHumidityByTemperature } from '@step-wise/physics-data'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'readMollierDiagram' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { T: Quantity, RH: Quantity }
function generateParameters() {
	const temperatureRange = maximumHumidityByTemperature.inputAxes[0]
	const T = getRandomQuantity({ min: 5, max: last(temperatureRange).number, unit: first(temperatureRange).unit, decimals: 0 })
	const RH = getRandomQuantity({ min: 20, max: 100, decimals: 0, unit: '%' })
	return { T, RH }
}

// Solution.
type ExerciseSolution = { AHmax: Quantity, AH: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { T, RH } }: CallbackData['getSolution']) {
	const AHmax = interpolateTable(T, maximumHumidityByTemperature)!.setSignificantDigits(2)
	const AH = RH.simplify().multiply(AHmax)
	return { AHmax, AH }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		AH: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.0005 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
