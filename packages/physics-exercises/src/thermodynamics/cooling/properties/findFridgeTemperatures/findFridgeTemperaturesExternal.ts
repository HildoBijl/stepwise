import { sample } from '@step-wise/js-utils'
import { unavailableGrading } from '@step-wise/exercise-grading'

import { buildMonoExercise } from '#physicsExerciseBuilding'

import { getTemperatures } from '../../coolingCycles/tools/index.ts'

export default buildMonoExercise({
	metadata: {
		skill: 'findFridgeTemperatures',
		comparisons: { Quantity: { value: { significantDigitTolerance: 1 } } },
	},

	generateParameters() {
		const type = sample(['fridge', 'heatPump'] as const)
		const { TCond, TEvap, dTCold, dTWarm } = getTemperatures()
		return { type, TCond, TEvap, dTCold, dTWarm }
	},

	getSolution({ parameters: { TCond, TEvap, dTCold, dTWarm } }) {
		const TWarm = TCond.subtract(dTWarm)
		const TCold = TEvap.add(dTCold)
		return { TCold, TWarm }
	},

	gradeInput(data) {
		return unavailableGrading(['TCold', 'TWarm'])
	},
})
