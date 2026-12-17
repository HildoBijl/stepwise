import { randomNumber } from '@step-wise/js-utils'
import { unavailableGrading } from '@step-wise/exercise-grading'
import { getRandomQuantity } from '@step-wise/physics-core'

import { buildMonoExercise } from '#physicsExerciseBuilding'

export default buildMonoExercise({
	metadata: {
		skill: 'calculateWithCOP',
		comparisons: { Quantity: { value: { significantDigitTolerance: 1 } } },
	},

	generateParameters() {
		const Pe = getRandomQuantity({
			min: 8,
			max: 15,
			significantDigits: 2,
			unit: 'kW',
		})
		const COP = randomNumber(3, 5)
		const Pin = Pe.multiply(COP - 1).roundToPrecision()

		return { Pe, Pin }
	},

	getSolution({ parameters: { Pe, Pin } }) {
		return {
			Pout: Pin.add(Pe, true),
			COP: Pin.add(Pe).divide(Pe).setUnit('').setSignificantDigits(2),
		}
	},

	checkInput(data) {
		return unavailableGrading('COP')
	},
})
