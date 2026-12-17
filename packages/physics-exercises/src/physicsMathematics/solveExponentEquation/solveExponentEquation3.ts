import { unavailableGrading } from '@step-wise/exercise-grading'
import { getRandomPrecisionNumber, getRandomExponentialPrecisionNumber } from '@step-wise/physics-core'

import { buildMonoExercise } from '#physicsExerciseBuilding'

// a*x^c = b*x^d

export default buildMonoExercise({
	metadata: {
		skill: 'solveExponentEquation',
		comparisons: { PrecisionNumber: { significantDigitTolerance: 2 } },
	},

	generateParameters() {
		const x = getRandomExponentialPrecisionNumber({ min: 0.1, max: 10, prevent: 1 })
		const a = getRandomExponentialPrecisionNumber({ min: 0.1, max: 10, significantDigits: 2 })
		const c = getRandomPrecisionNumber({ min: -3, max: 3, decimals: 1, prevent: 0 })
		const d = getRandomPrecisionNumber({ min: -3, max: 3, decimals: 1, prevent: [0, c.number] })
		const b = a.multiply(x.toPower(c.subtract(d))).setSignificantDigits(2).roundToPrecision()
		return { a, b, c, d }
	},

	getSolution({ parameters: { a, b, c, d } }) {
		const power = c.subtract(d, true)
		const bDivA = b.divide(a, true)
		const ans = b.divide(a).toPower(c.subtract(d).invert())
		return { power, bDivA, ans }
	},

	gradeInput(data) {
		return unavailableGrading('ans')
	},
})
