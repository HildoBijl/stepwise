import { sample } from '@step-wise/js-utils'
import { unavailableGrading } from '@step-wise/exercise-grading'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata, getInput } from '#physicsExerciseBuilding'

const gases = ['methane', 'helium', 'hydrogen'] as const

export default buildStepExercise({
	metadata: {
		skill: 'poissonsLaw',
		...createStepExerciseMetadata([[undefined, 'calculateWithPressure', undefined], 'specificHeatRatio', undefined, 'solveExponentEquation']),
		comparisons: {
			V2s: { value: { absoluteTolerance: 0.001, significantDigitTolerance: 1 } }, // Standard units, in m^3.
			p1s: { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 } },
			p2s: { value: { relativeTolerance: 0.001, significantDigitTolerance: 1 } },
			k: { value: { relativeTolerance: 0.015 } },
			V1: { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } },
		},
	},

	generateParameters() {
		const gas = sample(gases)
		const V2 = getRandomQuantity({ min: 20, max: 120, decimals: 0, unit: 'l' })
		const p1 = getRandomQuantity({ min: 2, max: 10, decimals: 1, unit: 'bar' })
		const p2 = getRandomQuantity({ min: 200, max: 300, decimals: -1, unit: 'bar' }).setDecimals(0)
		return { gas, V2, p1, p2 }
	},

	getSolution({ parameters: { gas, p1, p2, V2 } }) {
		const p1s = p1
		const p2s = p2
		const V2s = V2
		const { k } = gasProperties[gas]
		const eq = 0
		const V1 = V2.multiply(p2.divide(p1).value.toPower(k.value.invert()))
		return { k, p1s, p2s, V2s, eq, V1 }
	},

	checkInput(data, step, substep) {
		switch (step) {
			case 1:
				switch (substep) {
					case 1: return unavailableGrading('p1s') && getInput('p1s', data, Quantity).unit.equals(getInput('p2s', data, Quantity).unit, { target: 'unchanged' })
					case 2: return unavailableGrading('p2s') && getInput('p1s', data, Quantity).unit.equals(getInput('p2s', data, Quantity).unit, { target: 'unchanged' })
					case 3: return unavailableGrading('V2s')
				}
			case 2: return unavailableGrading('k')
			case 3: return unavailableGrading('eq')
			default: return unavailableGrading('V1')
		}
	},
})
