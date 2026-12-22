import { first, last } from '@step-wise/js-utils'
import { interpolateTable } from '@step-wise/interpolation'
import { getRandomQuantity } from '@step-wise/physics-core'
import { maximumHumidityByTemperature } from '@step-wise/physics-data'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'
import { gradeQuantity } from '@step-wise/physics-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// Metadata.
const metadata = { skill: 'readMollierDiagram' } satisfies MonoExerciseMetadata

// Parameters.
function generateParameters() {
	const temperatureRange = maximumHumidityByTemperature.inputAxes[0]
	const T = getRandomQuantity({ min: 5, max: last(temperatureRange).number, unit: first(temperatureRange).unit, decimals: 0 })
	const RH = getRandomQuantity({ min: 20, max: 100, decimals: 0, unit: '%' })
	return { T, RH }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { T, RH } }: GetSolutionData<ExerciseParameters>) {
	const AHmax = interpolateTable(T, maximumHumidityByTemperature)!.setSignificantDigits(2)
	const AH = RH.simplify().multiply(AHmax)
	return { AHmax, AH }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function gradeInput(data: CallbackData['gradeInput']) {
	return gradeFields(data, {
		AH: (answer, expected) => gradeQuantity(answer, expected, { value: { absoluteTolerance: 0.0005 } }),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
