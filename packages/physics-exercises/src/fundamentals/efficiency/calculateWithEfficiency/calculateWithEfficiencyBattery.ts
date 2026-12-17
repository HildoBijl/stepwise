import { unavailableGrading } from '@step-wise/exercise-grading'
import { getRandomQuantity } from '@step-wise/physics-core'

import { buildMonoExercise } from '#physicsExerciseBuilding'

export default buildMonoExercise({
	metadata: {
		skill: 'calculateWithEfficiency',
		comparisons: { Quantity: { value: { significantDigitTolerance: 1 } } },
	},

	generateParameters() {
		const E = getRandomQuantity({
			min: 15,
			max: 60,
			decimals: 0,
			unit: 'kWh',
		}).setSignificantDigits(3).roundToPrecision()
		const eta = getRandomQuantity({
			min: 0.915,
			max: 0.995,
			significantDigits: 3,
			unit: '',
		})
		const Ein = E.divide(eta).roundToPrecision()

		return { E, Ein }
	},

	getSolution({ parameters: { E, Ein } }) {
		return { eta: E.divide(Ein).setUnit('') }
	},

	gradeInput(data) {
		return unavailableGrading('eta')
	},
})
