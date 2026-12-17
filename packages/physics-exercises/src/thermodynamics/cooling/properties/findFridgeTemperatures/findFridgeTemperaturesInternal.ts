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
		const { TCold, TWarm, dTCold, dTWarm } = getTemperatures()
		return { type, TCold, TWarm, dTCold, dTWarm }
	},

	getSolution({ parameters: { type, TCold, TWarm, dTCold, dTWarm } }) {
		const TEvap = TCold.subtract(dTCold)
		const TCond = TWarm.add(dTWarm)
		return { type, TCold, TWarm, dTCold, dTWarm, TEvap, TCond }
	},

	checkInput(data) {
		return unavailableGrading(['TEvap', 'TCond'])
	},
})
