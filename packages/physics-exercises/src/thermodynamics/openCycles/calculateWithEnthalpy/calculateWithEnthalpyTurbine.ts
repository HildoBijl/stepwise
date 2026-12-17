import { unavailableGrading } from '@step-wise/exercise-grading'
import { Quantity, getRandomQuantity } from '@step-wise/physics-core'

import { buildStepExercise, createStepExerciseMetadata } from '#physicsExerciseBuilding'

export default buildStepExercise({
	metadata: {
		skill: 'calculateWithEnthalpy',
		...createStepExerciseMetadata(['massFlowTrick', 'calculateSpecificHeatAndMechanicalWork', 'solveLinearEquation']),
		comparisons: { Quantity: { value: { relativeTolerance: 0.01, significantDigitTolerance: 1 } } },
	},

	generateParameters() {
		const mdot = getRandomQuantity({ min: 10, max: 50, decimals: 0, unit: 'kg/s' })
		const wt = getRandomQuantity({ min: 600, max: 1200, unit: 'kJ/kg' })
		const P = mdot.multiply(wt).setUnit('MW').roundToPrecision()
		return { P, mdot }
	},

	getSolution({ parameters: { P, mdot } }) {
		const Ps = P.simplify()
		const wt = P.divide(mdot).setUnit('kJ/kg')
		const q = new Quantity('0 kJ/kg')
		const dh = q.subtract(wt)
		return { Ps, q, wt, dh }
	},

	gradeInput(data, step) {
		switch (step) {
			case 1: return unavailableGrading('wt')
			case 2: return unavailableGrading('q')
			default: return unavailableGrading('dh')
		}
	},
})
