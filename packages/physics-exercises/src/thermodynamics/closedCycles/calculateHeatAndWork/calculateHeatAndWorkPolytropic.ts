import { randomNumber } from '@step-wise/js-utils'
import { unavailableGrading } from '@step-wise/exercise-grading'
import { getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

const { Rs, cv } = gasProperties.air

export default buildStepExercise({
	metadata: {
		skill: 'calculateHeatAndWork',
		...createStepExerciseMetadata(['recognizeProcessTypes', undefined, ['specificGasConstant', 'specificHeats'], undefined, ['calculateWithMass', 'calculateWithTemperature'], undefined]),
		comparisons: {
			ms: { value: { relativeTolerance: 0.001 }, unit: { target: 'unchanged' } },
			T1s: { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 } },
			T2s: { value: { absoluteTolerance: 0.7, significantDigitTolerance: 2 } },
			Rs: { value: { relativeTolerance: 0.01 } },
			cv: { value: { relativeTolerance: 0.01 } },
			c: { value: { relativeTolerance: 0.02, significantDigitTolerance: 2 } },
			Q: { value: { relativeTolerance: 0.02, significantDigitTolerance: 2 } },
			W: { value: { relativeTolerance: 0.02, significantDigitTolerance: 2 } },
		},
	},

	generateParameters() {
		const n = getRandomQuantity({ min: 1.1, max: 1.35, decimals: 2, unit: '' })
		const m = getRandomQuantity({ min: 0.3, max: 1.5, significantDigits: 2, unit: 'g' })
		const T1 = getRandomQuantity({ min: 5, max: 30, significantDigits: 2, unit: 'degC' })
		const pressureRatio = randomNumber(2, 4)
		const T2 = T1.setUnit('K').multiply(Math.pow(pressureRatio, 1 - 1 / n.number)).setUnit('degC').roundToPrecision()
		return { m, T1, T2, n }
	},

	getSolution({ parameters: { m, T1, T2, n } }) {
		const ms = m.simplify()
		const T1s = T1
		const T2s = T2
		const cvSimplified = cv.simplify()
		const c = cvSimplified.subtract(Rs.divide(n.number - 1))
		const mdT = m.multiply(T2s.subtract(T1s))
		const Q = mdT.multiply(c).setUnit('J')
		const W = mdT.multiply(Rs).divide(1 - n.number).setUnit('J')
		return { process: 4, eq: 9, Rs, cv: cvSimplified, n, ms, c, T1s, T2s, Q, W }
	},

	gradeInput(data, step, substep) {
		switch (step) {
			case 1: return unavailableGrading('process')
			case 2: return unavailableGrading('eq')
			case 3:
				switch (substep) {
					case 1: return unavailableGrading('Rs')
					case 2: return unavailableGrading('cv')
				}
			case 4: return unavailableGrading('c')
			case 5:
				switch (substep) {
					case 1: return unavailableGrading('ms')
					case 2: return unavailableGrading(['T1s', 'T2s'])
				}
			default: return unavailableGrading(['Q', 'W'])
		}
	},
})
