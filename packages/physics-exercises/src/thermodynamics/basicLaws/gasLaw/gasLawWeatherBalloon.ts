import { unavailableGrading } from '@step-wise/exercise-grading'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'
import { gasProperties } from '@step-wise/physics-data'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

const { Rs } = gasProperties.helium

export default buildStepExercise({
	metadata: {
		...createStepExerciseMetadata(['gasLaw', 'gasLaw']),
		comparisons: {
			Quantity: { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } },
		},
	},

	generateParameters() {
		const p1 = new Quantity('1.0 bar')
		const V1 = getRandomQuantity({ min: 20, max: 300, significantDigits: 2, unit: 'm^3' })
		const T1 = getRandomQuantity({ min: 275, max: 295, significantDigits: 3, unit: 'K' })
		const p2 = getRandomQuantity({ min: 5, max: 20, significantDigits: 2, unit: 'mbar' })
		const T2 = getRandomQuantity({ min: 200, max: 250, significantDigits: 3, unit: 'K' })
		return { p1, p2, T1, T2, V1 }
	},

	getSolution({ parameters: { p1, p2, T1, T2, V1 } }) {
		const p1s = p1.simplify()
		const p2s = p2.simplify()
		const T1s = T1.simplify()
		const T2s = T2.simplify()
		const V1s = V1.simplify()
		const m = p1.multiply(V1).divide(Rs.multiply(T1)).setUnit('kg')
		const V2 = m.multiply(Rs).multiply(T2).divide(p2).setUnit('m^3')
		return { p1s, p2s, V1s, V2, T1s, T2s, m, Rs }
	},

	gradeInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading('m')
			default: return unavailableGrading('V2')
		}
	},
})
