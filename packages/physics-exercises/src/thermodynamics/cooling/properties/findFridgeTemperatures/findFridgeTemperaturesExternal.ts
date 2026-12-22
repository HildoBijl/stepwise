import { sample } from '@step-wise/js-utils'
import type { Quantity } from '@step-wise/physics-core'
import type { MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/exercise-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

import { getTemperatures } from '../../coolingCycles/tools/index.ts'

import { gradeFridgeTemperature } from './grading.ts'

// Metadata.
const metadata = { skill: 'findFridgeTemperatures' } satisfies MonoExerciseMetadata

// Parameters.
type ExerciseParameters = { type: 'fridge' | 'heatPump', TCond: Quantity, TEvap: Quantity, dTCold: Quantity, dTWarm: Quantity }
function generateParameters() {
	const type = sample(['fridge', 'heatPump'] as const)
	const { TCond, TEvap, dTCold, dTWarm } = getTemperatures()
	return { type, TCond, TEvap, dTCold, dTWarm }
}

// Solution.
type ExerciseSolution = { TCold: Quantity, TWarm: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { TCond, TEvap, dTCold, dTWarm } }: CallbackData['getSolution']) {
	const TWarm = TCond.subtract(dTWarm)
	const TCold = TEvap.add(dTCold)
	return { TCold, TWarm }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	const { TEvap, TCond, dTCold, dTWarm } = data.parameters
	const { TCold, TWarm } = data.solution!
	const wrongTCold = TEvap.subtract(dTCold)
	const wrongTWarm = TCond.add(dTWarm)
	return gradeFields(data, {
		TCold: (answer, expected) => gradeFridgeTemperature(answer, expected, wrongTCold, TWarm, wrongTWarm),
		TWarm: (answer, expected) => gradeFridgeTemperature(answer, expected, wrongTWarm, TCold, wrongTCold),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
