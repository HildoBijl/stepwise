import { randomInteger } from '@step-wise/js-utils'
import { interpolateTable } from '@step-wise/interpolation'
import { unavailableGrading } from '@step-wise/exercise-grading'
import { saturatedSteamPropertiesByPressure } from '@step-wise/physics-data'

import { buildMonoExercise } from '#physicsExerciseBuilding'

export default buildMonoExercise({
	metadata: {
		skill: 'lookUpSteamProperties',
		comparisons: { Quantity: { value: { relativeTolerance: 0.001 } } },
	},

	generateParameters() {
		const pressureRange = saturatedSteamPropertiesByPressure.inputAxes[0]
		const p = pressureRange[randomInteger(0, Math.min(25, pressureRange.length))]
		const type = randomInteger(1, 2)
		return { p, type }
	},

	getSolution({ parameters: { p, type } }) {
		const T = interpolateTable(p, saturatedSteamPropertiesByPressure, 'boilingTemperature')
		const h = interpolateTable(p, saturatedSteamPropertiesByPressure, type === 1 ? 'enthalpyLiquid' : 'enthalpyVapor')
		const s = interpolateTable(p, saturatedSteamPropertiesByPressure, type === 1 ? 'entropyLiquid' : 'entropyVapor')
		return { p, type, T, h, s }
	},

	checkInput(data) {
		return unavailableGrading(['T', 'h', 's'])
	},
})
