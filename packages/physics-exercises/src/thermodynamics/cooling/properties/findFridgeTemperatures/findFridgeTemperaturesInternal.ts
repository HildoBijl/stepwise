import { sample } from '@step-wise/js-utils'
import type { GetSolutionData, MonoExerciseCallbackData, MonoExerciseMetadata } from '@step-wise/input-exercises'
import { gradeFields } from '@step-wise/grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

import { getTemperatures } from '../../coolingCycles/tools/index.ts'

import { gradeFridgeTemperature } from './grading.ts'

// Metadata.
const metadata = { skill: 'findFridgeTemperatures' } satisfies MonoExerciseMetadata

// Parameters.
function generateParameters() {
	const type = sample(['fridge', 'heatPump'] as const)
	const { TCold, TWarm, dTCold, dTWarm } = getTemperatures()
	return { type, TCold, TWarm, dTCold, dTWarm }
}
type ExerciseParameters = ReturnType<typeof generateParameters>

// Solution.
function getSolution({ parameters: { type, TCold, TWarm, dTCold, dTWarm } }: GetSolutionData<ExerciseParameters>) {
	const TEvap = TCold.subtract(dTCold)
	const TCond = TWarm.add(dTWarm)
	return { type, TCold, TWarm, dTCold, dTWarm, TEvap, TCond }
}
type ExerciseSolution = ReturnType<typeof getSolution>

// Grading.
type CallbackData = MonoExerciseCallbackData<ExerciseParameters, ExerciseSolution>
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
