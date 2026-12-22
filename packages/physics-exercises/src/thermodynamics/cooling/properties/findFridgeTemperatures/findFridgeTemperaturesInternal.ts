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
type ExerciseParameters = { type: 'fridge' | 'heatPump', TCold: Quantity, TWarm: Quantity, dTCold: Quantity, dTWarm: Quantity }
function generateParameters() {
	const type = sample(['fridge', 'heatPump'] as const)
	const { TCold, TWarm, dTCold, dTWarm } = getTemperatures()
	return { type, TCold, TWarm, dTCold, dTWarm }
}

// Solution.
type ExerciseSolution = { type: 'fridge' | 'heatPump', TCold: Quantity, TWarm: Quantity, dTCold: Quantity, dTWarm: Quantity, TEvap: Quantity, TCond: Quantity }
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
function getSolution({ parameters: { type, TCold, TWarm, dTCold, dTWarm } }: CallbackData['getSolution']) {
	const TEvap = TCold.subtract(dTCold)
	const TCond = TWarm.add(dTWarm)
	return { type, TCold, TWarm, dTCold, dTWarm, TEvap, TCond }
}

// Grading.
function gradeInput(data: CallbackData['gradeInput']) {
	const { TCold, TWarm, dTCold, dTWarm } = data.parameters
	const { TEvap, TCond } = data.solution!
	const wrongTEvap = TCold.add(dTCold)
	const wrongTCond = TWarm.subtract(dTWarm)
	return gradeFields(data, {
		TEvap: (answer, expected) => gradeFridgeTemperature(answer, expected, wrongTEvap, TCond, wrongTCond),
		TCond: (answer, expected) => gradeFridgeTemperature(answer, expected, wrongTCond, TEvap, wrongTEvap),
	})
}

// Build.
export default buildMonoExercise<ExerciseParameters, ExerciseSolution>({ metadata, generateParameters, getSolution, gradeInput })
