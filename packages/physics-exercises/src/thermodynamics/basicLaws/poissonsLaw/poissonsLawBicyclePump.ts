import { randomNumber } from '@step-wise/js-utils'
import { compareInputs } from '@step-wise/exercise-grading'
import { Quantity, getRandomPrecisionNumber, getRandomQuantity } from '@step-wise/physics-core'

import { buildStepExercise, createStepExerciseMetadata, getInput } from '#physicsExerciseBuilding'

export default buildStepExercise({
	metadata: {
		skill: 'poissonsLaw',
		...createStepExerciseMetadata([['calculateWithTemperature', undefined, 'calculateWithVolume'], undefined, 'solveLinearEquation']),
		comparisons: {
			V1s: { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 } },
			V2s: { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 } },
			T1s: { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 }, unit: { target: 'unchanged' } },
			T2: { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } },
		},
	},

	generateParameters() {
		const n = getRandomPrecisionNumber({ min: 1.1, max: 1.3, decimals: 1 })
		const T1 = getRandomQuantity({ min: 5, max: 30, significantDigits: 2, unit: 'degC' })
		const V1 = getRandomQuantity({ min: 0.2, max: 1.2, significantDigits: 2, unit: 'l' })
		const pressureRatio = randomNumber(2, 5)
		const V2 = V1.multiply(Math.pow(pressureRatio, -1 / n.number)).roundToPrecision()
		return { n, T1, V1, V2 }
	},

	getSolution({ parameters: { n, T1, V1, V2 } }) {
		const T1s = T1.simplify()
		const V1s = V1
		const V2s = V2
		const eq = 1
		const T2 = T1s.multiply(V1.value.divide(V2.value).toPower(n.subtract(1)))
		return { n, T1s, T2, V1s, V2s, eq }
	},

	checkInput(data, step, substep) {
		switch (step) {
			case 1:
				switch (substep) {
					case 1: return compareInputs('T1s', data)
					case 2: return compareInputs('V1s', data) && getInput('V1s', data, Quantity).unit.equals(getInput('V2s', data, Quantity).unit, { target: 'unchanged' })
					case 3: return compareInputs('V2s', data) && getInput('V1s', data, Quantity).unit.equals(getInput('V2s', data, Quantity).unit, { target: 'unchanged' })
				}
			case 2: return compareInputs('eq', data)
			default: return compareInputs('T2', data)
		}
	},
})
