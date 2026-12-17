import { sample } from '@step-wise/js-utils'
import { unavailableGrading } from '@step-wise/exercise-grading'
import { getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

const gases = ['air', 'carbonMonoxide', 'hydrogen', 'methane', 'nitrogen', 'oxygen'] as const

export default buildStepExercise({
	metadata: {
		skill: 'calculateHeatAndWork',
		...createStepExerciseMetadata(['recognizeProcessTypes', undefined, ['specificHeats', 'specificGasConstant'], ['calculateWithMass', 'calculateWithTemperature'], undefined]),
		comparisons: {
			Quantity: { value: { relativeTolerance: 0.015, significantDigitTolerance: 2 } },
			ms: { value: { relativeTolerance: 0.001 }, unit: { target: 'unchanged' } },
			T1s: { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 } },
			T2s: { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 } },
		},
	},

	generateParameters() {
		const gas = sample(gases)
		const m = getRandomQuantity({ min: 20, max: 200, significantDigits: 2, unit: 'g' })
		const T1 = getRandomQuantity({ min: 1, max: 10, decimals: 0, unit: 'degC' })
		const T2 = getRandomQuantity({ min: 30, max: 60, decimals: 0, unit: 'degC' })
		return { gas, m, T1, T2 }
	},

	getSolution({ parameters: { gas, m, T1, T2 } }) {
		const { Rs } = gasProperties[gas]
		const cp = gasProperties[gas].cp.simplify()
		const T1s = T1
		const T2s = T2
		const ms = m.simplify()
		const dT = T2s.subtract(T1s)
		const Q = ms.multiply(cp).multiply(dT).setUnit('J')
		const W = ms.multiply(Rs).multiply(dT).setUnit('J')
		return { gas, process: 0, eq: 1, ms, T1s, T2s, cp, Rs, Q, W }
	},

	checkInput(data, step, substep) {
		switch (step) {
			case 1: return unavailableGrading('process')
			case 2: return unavailableGrading('eq')
			case 3:
				switch (substep) {
					case 1: return unavailableGrading('cp')
					case 2: return unavailableGrading('Rs')
				}
			case 4:
				switch (substep) {
					case 1: return unavailableGrading('ms')
					case 2: return unavailableGrading(['T1s', 'T2s'])
				}
			default: return unavailableGrading(['Q', 'W'])
		}
	},
})
