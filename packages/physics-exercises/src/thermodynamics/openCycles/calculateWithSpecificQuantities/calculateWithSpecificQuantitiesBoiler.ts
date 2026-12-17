import { unavailableGrading } from '@step-wise/exercise-grading'
import { getRandomQuantity } from '@step-wise/physics-core'

import { buildMonoExercise } from '#physicsExerciseBuilding'

export function generateParameters() {
	const q = getRandomQuantity({ min: 150, max: 250, unit: 'kJ/kg' })
	const Q = getRandomQuantity({ min: 100, max: 200, decimals: -1, unit: 'MJ' }).setDecimals(0)
	const m = Q.divide(q).setUnit('kg').setDecimals(-1).roundToPrecision().setDecimals(0)
	return { Q, m }
}

export default buildMonoExercise({
	metadata: {
		skill: 'calculateWithSpecificQuantities',
		comparisons: { Quantity: { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } } },
	},

	generateParameters: () => generateParameters(),
	getSolution({ parameters: { Q, m } }) {
		const Qs = Q.simplify()
		const q = Qs.divide(m).setUnit('J/kg')
		return { Qs, q }
	},

	checkInput(data) {
		return unavailableGrading('q')
	},
})
